import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withLogging } from "@/lib/middleware";
import { z } from "zod";

const debugUserSchema = z.object({
  email: z.string().email("Invalid email address"),
});

/**
 * Debug endpoint to check if user exists and has password
 * Usage: POST /api/debug-user with { email: "user@example.com" }
 */
export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const json = await req.json();
      const parsed = debugUserSchema.safeParse(json);

      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid email address" },
          { status: 400 }
        );
      }

      const { email } = parsed.data;
      const normalizedEmail = email.toLowerCase().trim();

      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          email: true,
          name: true,
          passwordHash: true,
          role: true,
          createdAt: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          email: normalizedEmail,
          userFound: !!user,
          hasPassword: !!user?.passwordHash,
          user: user ? {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            hasPasswordHash: !!user.passwordHash,
            createdAt: user.createdAt,
          } : null,
        },
        requestId,
      });
    } catch (err: any) {
      logger.error('Debug user error', { error: err.message });
      return NextResponse.json(
        { error: err.message },
        { status: 500 }
      );
    }
  });
}

