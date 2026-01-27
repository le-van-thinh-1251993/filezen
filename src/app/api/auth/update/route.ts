import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";

const updateProfileSchema = z.object({
  name: z.string().optional(),
  lastName: z.string().optional(),
  country: z.string().optional(),
  timezone: z.string().optional(),
  locale: z.enum(['en', 'vi']).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const json = await req.json();
    const parsed = updateProfileSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid input format" },
        { status: 400 }
      );
    }

    const { name, lastName, country, timezone, locale } = parsed.data;

    // Build update data
    const updateData: Record<string, any> = {};
    
    if (name !== undefined) updateData.name = name?.trim() || null;
    if (lastName !== undefined) updateData.lastName = lastName?.trim() || null;
    if (country !== undefined) updateData.country = country?.trim() || null;
    if (timezone !== undefined) updateData.timezone = timezone?.trim() || null;
    if (locale !== undefined) updateData.locale = locale;

    // If no fields to update, return error
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No fields to update" },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        role: true,
        locale: true,
        name: true,
        lastName: true,
        country: true,
        timezone: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: { user: updatedUser },
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

