import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Full name, email, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 5) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 5 characters long." },
        { status: 400 }
      );
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Check if email already registered
    const existing = await prisma.user.findUnique({
      where: { loginEmail: trimmedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email address already exists." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
      data: {
        realFullName: name.trim(),
        loginEmail: trimmedEmail,
        passwordHash,
        role: "unassigned",
        approvalStatus: "pending",
        isActive: false,
        westernPersonaName: "Pending Assignment",
        westernPersonaTitle: "Floor Trainee",
        virtualPhoneDid: "Unallocated",
        brandEmail: trimmedEmail,
        maxConcurrentChats: 3,
        monthlyDepositTarget: 10000,
        monthlyLeadTarget: 20,
      },
      select: {
        id: true,
        realFullName: true,
        loginEmail: true,
        role: true,
        approvalStatus: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration submitted successfully! Please wait for agency owner approval.",
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Registration failed" },
      { status: 500 }
    );
  }
}
