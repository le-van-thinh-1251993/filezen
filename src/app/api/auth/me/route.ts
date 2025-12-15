import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractSessionToken, validateSession } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      // Log cookies for debugging
      const cookieHeader = req.headers.get("cookie") || "";
      logger.info('Get user info - cookies received', { 
        hasCookieHeader: !!cookieHeader,
        cookieHeaderLength: cookieHeader.length,
        cookieHeaderPreview: cookieHeader.substring(0, 100)
      });
      
      const token = extractSessionToken(req);
      logger.info('Get user info - token extracted', { 
        hasToken: !!token,
        tokenPreview: token ? token.substring(0, 20) + '...' : null
      });
      
      if (!token) {
        logger.info('Get user info - no token');
        return NextResponse.json({
          success: false,
          data: { user: null },
          requestId,
        }, { status: 200 });
      }
      
      let session;
      try {
        session = await validateSession(token);
        logger.info('Get user info - session validated', { 
          hasSession: !!session,
          hasUser: !!session?.user,
          userId: session?.user?.id
        });
      } catch (sessionError: any) {
        logger.error('Session validation error', { 
          error: sessionError.message,
          stack: sessionError.stack,
          errorName: sessionError.name
        });
        throw sessionError; // Re-throw to be caught by outer catch
      }

      if (!session || !session.user) {
        logger.info('Get user info - unauthorized');
        return NextResponse.json({
          success: false,
          data: { user: null },
          requestId,
        }, { status: 200 }); // Return 200 with success:false for easier client handling
      }

      // Get OAuth accounts
      let oauthAccounts: Array<{
        id: string;
        provider: string;
        email: string | null;
        name: string | null;
        picture: string | null;
      }> = [];
      try {
        oauthAccounts = await prisma.oAuthAccount.findMany({
          where: { userId: session.user.id },
          select: {
            id: true,
            provider: true,
            email: true,
            name: true,
            picture: true,
          },
        });
      } catch (oauthError: any) {
        logger.warn('Failed to fetch OAuth accounts', { 
          error: oauthError.message,
          userId: session.user.id 
        });
        // Continue without OAuth accounts
        oauthAccounts = [];
      }

      const user = {
        id: session.user.id,
        email: session.user.email,
        role: session.user.role,
        locale: session.user.locale,
        name: session.user.name,
        lastName: session.user.lastName,
        country: session.user.country,
        timezone: session.user.timezone,
        createdAt: session.user.createdAt,
        oauthAccounts,
      };

      logger.info('User info retrieved', { userId: user.id });

      return NextResponse.json({
        success: true,
        data: { user },
        requestId,
      });
    } catch (err: any) {
      logger.error('Get user info error', { 
        error: err.message, 
        stack: err.stack,
        errorName: err.name,
        errorCode: err.code,
        errorCause: err.cause,
        fullError: err.toString()
      });
      return createErrorResponse(
        "AUTH_500", 
        `Internal server error: ${err.message || 'Unknown error'}`,
        500, 
        requestId
      );
    }
  });
}

