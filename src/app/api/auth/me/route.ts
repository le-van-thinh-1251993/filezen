import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    // Use NextAuth session
    const session = await auth();
    
    if (!session || !session.user?.email) {
      return NextResponse.json({
        success: false,
        data: { user: null },
      }, { status: 401 });
    }

    // Get user from database with full info
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        email: true,
        role: true,
        locale: true,
        name: true,
        lastName: true,
        country: true,
        timezone: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        data: { user: null },
      }, { status: 401 });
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
        where: { userId: user.id },
        select: {
          id: true,
          provider: true,
          email: true,
          name: true,
          picture: true,
        },
      });
    } catch {
      // Continue without OAuth accounts
      oauthAccounts = [];
    }

    const userData = {
      id: user.id,
      email: user.email,
      role: user.role,
      locale: user.locale,
      name: user.name,
      lastName: user.lastName,
      country: user.country,
      timezone: user.timezone,
      createdAt: user.createdAt,
      oauthAccounts,
    };

    return NextResponse.json({
      success: true,
      data: { user: userData },
    });
  } catch (error: any) {
    console.error('Error fetching user data:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

