import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractSessionToken, validateSession } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { z } from "zod";
import { logAuth } from "@/lib/logger";
import { getClientIp } from "@/lib/auth";

const updateProfileSchema = z.object({
  name: z.string().optional(),
  lastName: z.string().optional(),
  country: z.string().optional(),
  timezone: z.string().optional(),
  locale: z.enum(['en', 'vi']).optional(),
});

export async function PATCH(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const token = extractSessionToken(req);
      const session = await validateSession(token);

      if (!session || !session.user) {
        logger.warn('Update profile - unauthorized');
        return createErrorResponse("AUTH_401", "Unauthorized", 401, requestId);
      }

      const json = await req.json();
      
      logger.info('Update profile request received', { 
        userId: session.user.id,
        rawData: json
      });

      const parsed = updateProfileSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid update profile input', { 
          errors: parsed.error.issues,
          input: json
        });
        return createErrorResponse("AUTH_002", "Invalid input format", 400, requestId);
      }

      const { name, lastName, country, timezone, locale } = parsed.data;

      // Build update data object - only include fields that are provided
      const updateData: {
        name?: string | null;
        lastName?: string | null;
        country?: string | null;
        timezone?: string | null;
        locale?: string;
      } = {};
      
      // Process each field: always include if provided, even if empty (will be null)
      if (name !== undefined) {
        updateData.name = (typeof name === 'string' && name.trim()) ? name.trim() : null;
      }
      if (lastName !== undefined) {
        updateData.lastName = (typeof lastName === 'string' && lastName.trim()) ? lastName.trim() : null;
      }
      if (country !== undefined) {
        updateData.country = (typeof country === 'string' && country.trim()) ? country.trim() : null;
      }
      if (timezone !== undefined) {
        updateData.timezone = (typeof timezone === 'string' && timezone.trim()) ? timezone.trim() : null;
      }
      if (locale && (locale === 'en' || locale === 'vi')) {
        updateData.locale = locale;
      }

      // If no fields to update, return error
      if (Object.keys(updateData).length === 0) {
        logger.warn('Update profile - no fields to update', { parsedData: parsed.data });
        return createErrorResponse("AUTH_002", "No fields to update", 400, requestId);
      }

      logger.info('Updating user profile', { 
        userId: session.user.id, 
        updateData,
        updateDataKeys: Object.keys(updateData)
      });

      try {
        // Update user profile
        const updatedUserRaw = await prisma.user.update({
          where: { id: session.user.id },
          data: updateData,
        });
        
        // Map to response format - handle fields that may not be in Prisma types yet
        const updatedUser = {
          id: updatedUserRaw.id,
          email: updatedUserRaw.email,
          role: updatedUserRaw.role,
          locale: updatedUserRaw.locale,
          name: (updatedUserRaw as any).name || null,
          lastName: (updatedUserRaw as any).lastName || null,
          country: (updatedUserRaw as any).country || null,
          timezone: (updatedUserRaw as any).timezone || null,
          createdAt: updatedUserRaw.createdAt,
        };

        logger.info('User profile updated successfully', { userId: updatedUser.id });
        // Log profile update details
        logger.info('Profile update logged', { 
          userId: updatedUser.id, 
          email: updatedUser.email,
          ip: getClientIp(req),
          fields: Object.keys(updateData)
        });

        return NextResponse.json({
          success: true,
          data: { user: updatedUser },
          requestId,
        });
      } catch (prismaError: any) {
        logger.error('Prisma update error', { 
          error: prismaError.message, 
          code: prismaError.code,
          meta: prismaError.meta,
          stack: prismaError.stack,
          updateData
        });
        
        // Provide more specific error messages
        let errorMessage = 'Failed to update profile';
        if (prismaError.code === 'P2002') {
          errorMessage = 'A record with this value already exists';
        } else if (prismaError.code === 'P2025') {
          errorMessage = 'User not found';
        } else if (prismaError.message) {
          errorMessage = prismaError.message;
        }
        
        return createErrorResponse(
          "AUTH_500", 
          `Database error: ${errorMessage}`,
          500, 
          requestId
        );
      }
    } catch (err: any) {
      logger.error('Update profile error', { 
        error: err.message, 
        stack: err.stack 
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

