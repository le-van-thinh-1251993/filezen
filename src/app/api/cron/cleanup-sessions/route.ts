import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Cron job endpoint to cleanup expired sessions
// Should be called periodically by a scheduler (e.g., Vercel Cron, GitHub Actions, or external cron service)
// Authorization: Use a secret token in the request header

export async function POST(req: NextRequest) {
  try {
    // Verify cron secret to prevent unauthorized access
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error("CRON_SECRET not configured");
      return NextResponse.json(
        { success: false, error: { code: "CRON_001", message: "Cron not configured" } },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: { code: "CRON_002", message: "Unauthorized" } },
        { status: 401 }
      );
    }

    // Delete all sessions that have expired
    const result = await prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    console.log(`Cleaned up ${result.count} expired sessions`);

    return NextResponse.json({
      success: true,
      data: {
        deletedCount: result.count,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("Session cleanup error", err);
    return NextResponse.json(
      { success: false, error: { code: "CRON_500", message: "Internal server error" } },
      { status: 500 }
    );
  }
}
