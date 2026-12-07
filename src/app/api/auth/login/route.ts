import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please provide both email and password." },
        { status: 400 }
      );
    }

    const trimmedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { loginEmail: trimmedEmail },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.approvalStatus === "pending") {
      return NextResponse.json(
        {
          success: false,
          isPending: true,
          error: "Your staff account application is currently pending owner review (Ali Khan).",
        },
        { status: 403 }
      );
    }

    if (user.approvalStatus === "rejected") {
      return NextResponse.json(
        {
          success: false,
          error: "Your staff account registration has been declined by floor management.",
        },
        { status: 403 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        {
          success: false,
          error: "This staff account has been deactivated. Please contact floor supervisor.",
        },
        { status: 403 }
      );
    }

    // Generate JWT Session Token
    const token = await signSessionToken({
      userId: user.id,
      email: user.loginEmail,
      role: user.role,
      approvalStatus: user.approvalStatus,
      westernPersonaName: user.westernPersonaName || user.realFullName,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        tenantId: user.tenantId,
        realFullName: user.realFullName,
        loginEmail: user.loginEmail,
        role: user.role,
        approvalStatus: user.approvalStatus,
        isActive: user.isActive,
        assignedBrandId: user.assignedBrandId,
        assignedBrandName: user.assignedBrandName,
        assignedBrandIds: user.assignedBrandIds ? JSON.parse(user.assignedBrandIds) : [],
        westernPersonaName: user.westernPersonaName,
        westernPersonaTitle: user.westernPersonaTitle,
        virtualPhoneDid: user.virtualPhoneDid,
        brandEmail: user.brandEmail,
        maxConcurrentChats: user.maxConcurrentChats,
        monthlyDepositTarget: user.monthlyDepositTarget,
        monthlyLeadTarget: user.monthlyLeadTarget,
      },
    });

    // Set HTTP-Only Cookie
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Authentication error" },
      { status: 500 }
    );
  }
}
