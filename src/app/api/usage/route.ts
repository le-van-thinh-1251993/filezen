
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

// Limits
const USER_LIMIT = 10;
const ADMIN_ROLES = ['admin', 'super-admin', 'super_admin', 'superadmin', 'SUPER_ADMIN', 'ADMIN'];

export async function GET(request: Request) {
    const session = await auth();
    const { searchParams } = new URL(request.url);
    const toolId = searchParams.get('toolId');

    if (!toolId) {
        return NextResponse.json({ error: 'Tool ID required' }, { status: 400 });
    }

    // Guest: Client-side logic handles this (3/day)
    if (!session || !session.user?.email) {
        return NextResponse.json({
            role: 'guest',
            limit: 3,
            count: 0 // Client handles actual count
        });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, role: true }
    });

    if (!user) {
        return NextResponse.json({
            role: 'guest',
            limit: 3,
            count: 0
        });
    }

    const { id: userId, role } = user;

    // Admin: Unlimited
    if (role && (ADMIN_ROLES.includes(role) || role === 'SUPER_ADMIN')) {
        return NextResponse.json({
            role: 'admin',
            limit: Infinity,
            count: 0,
            remaining: Infinity
        });
    }

    // User: Check DB
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const usage = await prisma.userUsage.findUnique({
        where: {
            userId_toolId_date: {
                userId,
                toolId,
                date: today
            }
        }
    });

    const count = usage ? usage.count : 0;
    const remaining = Math.max(0, USER_LIMIT - count);

    return NextResponse.json({
        role: 'user',
        limit: USER_LIMIT,
        count,
        remaining
    });
}

export async function POST(request: Request) {
    const session = await auth();

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, role: true }
    });

    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { id: userId, role } = user;

    // Admin: Unlimited, don't track or always success
    if (role && (ADMIN_ROLES.includes(role) || role === 'SUPER_ADMIN')) {
        return NextResponse.json({ success: true, remaining: Infinity });
    }

    const body = await request.json();
    const { toolId } = body;

    if (!toolId) {
        return NextResponse.json({ error: 'Tool ID required' }, { status: 400 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check current usage first
    const existingUsage = await prisma.userUsage.findUnique({
        where: {
            userId_toolId_date: {
                userId,
                toolId,
                date: today
            }
        }
    });

    const currentCount = existingUsage ? existingUsage.count : 0;

    if (currentCount >= USER_LIMIT) {
        return NextResponse.json({ error: 'Limit reached' }, { status: 403 });
    }

    // Increment
    const result = await prisma.userUsage.upsert({
        where: {
            userId_toolId_date: {
                userId,
                toolId,
                date: today
            }
        },
        update: {
            count: { increment: 1 }
        },
        create: {
            userId,
            toolId,
            date: today,
            count: 1
        }
    });

    return NextResponse.json({
        success: true,
        count: result.count,
        remaining: USER_LIMIT - result.count
    });
}
