import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractSessionToken, validateSession } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { z } from "zod";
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
      // Prisma doesn't accept undefined, so we only include fields that have values
      const updateData: {
        name?: string | null;
        lastName?: string | null;
        country?: string | null;
        timezone?: string | null;
        locale?: string;
      } = {};
      
      // Process each field: convert empty strings to null, trim non-empty strings
      // Only add to updateData if the field was provided (not undefined)
      if (name !== undefined) {
        if (typeof name === 'string') {
          const trimmed = name.trim();
          updateData.name = trimmed.length > 0 ? trimmed : null;
        } else if (name === null) {
          updateData.name = null;
        }
      }
      
      if (lastName !== undefined) {
        if (typeof lastName === 'string') {
          const trimmed = lastName.trim();
          updateData.lastName = trimmed.length > 0 ? trimmed : null;
        } else if (lastName === null) {
          updateData.lastName = null;
        }
      }
      
      if (country !== undefined) {
        if (typeof country === 'string') {
          const trimmed = country.trim();
          updateData.country = trimmed.length > 0 ? trimmed : null;
        } else if (country === null) {
          updateData.country = null;
        }
      }
      
      if (timezone !== undefined) {
        if (typeof timezone === 'string') {
          const trimmed = timezone.trim();
          updateData.timezone = trimmed.length > 0 ? trimmed : null;
        } else if (timezone === null) {
          updateData.timezone = null;
        }
      }
      
      if (locale !== undefined && (locale === 'en' || locale === 'vi')) {
        updateData.locale = locale;
      }

      // If no fields to update, return error
      if (!updateData || typeof updateData !== 'object' || Object.keys(updateData).length === 0) {
        logger.warn('Update profile - no fields to update', { parsedData: parsed.data });
        return createErrorResponse("AUTH_002", "No fields to update", 400, requestId);
      }

      logger.info('Updating user profile', { 
        userId: session.user.id, 
        updateData,
        updateDataKeys: Object.keys(updateData),
        updateDataStringified: JSON.stringify(updateData)
      });

      // Validate updateData - ensure no undefined values and only allowed fields
      // Only include fields that are explicitly allowed in the schema
      const allowedFields = ['name', 'lastName', 'country', 'timezone', 'locale'];
      const sanitizedUpdateData: {
        name?: string | null;
        lastName?: string | null;
        country?: string | null;
        timezone?: string | null;
        locale?: string;
      } = {};
      
      for (const key of allowedFields) {
        if (key in updateData && updateData[key as keyof typeof updateData] !== undefined) {
          sanitizedUpdateData[key as keyof typeof sanitizedUpdateData] = updateData[key as keyof typeof updateData] as any;
        }
      }

      if (!sanitizedUpdateData || typeof sanitizedUpdateData !== 'object' || Object.keys(sanitizedUpdateData).length === 0) {
        logger.warn('Update profile - no valid fields to update after sanitization', { 
          originalUpdateData: updateData,
          parsedData: parsed.data 
        });
        return createErrorResponse("AUTH_002", "No fields to update", 400, requestId);
      }

      logger.info('Sanitized update data', { 
        sanitizedUpdateData,
        sanitizedKeys: Object.keys(sanitizedUpdateData),
        sanitizedStringified: JSON.stringify(sanitizedUpdateData)
      });

      // Update user profile - use explicit type-safe data object
      const prismaUpdateData: {
        name?: string | null;
        lastName?: string | null;
        country?: string | null;
        timezone?: string | null;
        locale?: string;
      } = {};
      
      if ('name' in sanitizedUpdateData) {
        prismaUpdateData.name = sanitizedUpdateData.name;
      }
      if ('lastName' in sanitizedUpdateData) {
        prismaUpdateData.lastName = sanitizedUpdateData.lastName;
      }
      if ('country' in sanitizedUpdateData) {
        prismaUpdateData.country = sanitizedUpdateData.country;
      }
      if ('timezone' in sanitizedUpdateData) {
        prismaUpdateData.timezone = sanitizedUpdateData.timezone;
      }
      if ('locale' in sanitizedUpdateData && sanitizedUpdateData.locale) {
        prismaUpdateData.locale = sanitizedUpdateData.locale;
      }

      logger.info('Prisma update data', { 
        prismaUpdateData,
        prismaUpdateDataStringified: JSON.stringify(prismaUpdateData)
      });

      try {
        // First, verify the user exists and check if fields are accessible
        const existingUser = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: {
            id: true,
            name: true,
            lastName: true,
            country: true,
            timezone: true,
          },
        });

        if (!existingUser) {
          logger.error('User not found for update', { userId: session.user.id });
          return createErrorResponse("AUTH_404", "User not found", 404, requestId);
        }

        logger.info('User found, attempting update', {
          userId: existingUser.id,
          existingFields: {
            hasName: existingUser.name !== null && existingUser.name !== undefined,
            hasLastName: existingUser.lastName !== null && existingUser.lastName !== undefined,
            hasCountry: existingUser.country !== null && existingUser.country !== undefined,
            hasTimezone: existingUser.timezone !== null && existingUser.timezone !== undefined,
          }
        });

        const updatedUserRaw = await prisma.user.update({
          where: { id: session.user.id },
          data: prismaUpdateData,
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
          fields: updateData && typeof updateData === 'object' ? Object.keys(updateData) : []
        });

        return NextResponse.json({
          success: true,
          data: { user: updatedUser },
          requestId,
        });
      } catch (prismaError: any) {
        // Log full error details for debugging
        const errorDetails = {
          message: prismaError.message,
          code: prismaError.code,
          meta: prismaError.meta,
          name: prismaError.name,
          cause: prismaError.cause,
          clientVersion: prismaError.clientVersion,
          stack: prismaError.stack,
          updateData: prismaUpdateData,
          sanitizedUpdateData,
          originalUpdateData: updateData,
        };
        
        logger.error('Prisma update error - full details', errorDetails);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to update profile';
        let errorCode = "AUTH_500";
        
        if (prismaError.code === 'P2002') {
          errorMessage = 'A record with this value already exists';
        } else if (prismaError.code === 'P2025') {
          errorMessage = 'User not found';
          errorCode = "AUTH_404";
        } else if (prismaError.code === 'P2003') {
          errorMessage = 'Foreign key constraint failed';
        } else if (prismaError.code === 'P2011') {
          errorMessage = 'Null constraint violation';
        } else if (prismaError.code === 'P2012') {
          errorMessage = 'Missing required value';
        } else if (prismaError.message) {
          // Use the full error message, not just "Invalid"
          errorMessage = prismaError.message;
          
          // If message is just "Invalid", this usually means:
          // 1. Field doesn't exist in database (migration not run)
          // 2. Prisma client is out of sync with database
          // 3. Type mismatch
          if (errorMessage === 'Invalid' || errorMessage.includes('Unknown arg')) {
            const attemptedFields = prismaUpdateData && typeof prismaUpdateData === 'object' ? Object.keys(prismaUpdateData) : [];
            errorMessage = `Invalid field(s) in update request. This usually means:
1. Database migration not run - please run: npx prisma migrate deploy
2. Prisma client out of sync - please run: npx prisma generate
3. Field(s) attempted: ${attemptedFields.join(', ')}
Original error: ${prismaError.message}`;
            
            if (prismaError.meta) {
              errorMessage += `\nMeta: ${JSON.stringify(prismaError.meta)}`;
            }
            if (prismaError.cause) {
              errorMessage += `\nCause: ${JSON.stringify(prismaError.cause)}`;
            }
          }
        }
        
        // Include more context in the error response for debugging
        return createErrorResponse(
          errorCode, 
          errorMessage,
          500, 
          requestId,
          { 
            code: prismaError.code,
            meta: prismaError.meta,
            attemptedFields: prismaUpdateData && typeof prismaUpdateData === 'object' ? Object.keys(prismaUpdateData) : [],
            suggestion: errorMessage.includes('migration') 
              ? 'Run: npx prisma migrate deploy && npx prisma generate'
              : 'Check server logs for details'
          }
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

