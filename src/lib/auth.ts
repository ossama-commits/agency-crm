import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "omni_session_token";
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-jwt-key-replace-in-production-omnipublish-2026"
);

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  approvalStatus: string;
  westernPersonaName?: string;
  [key: string]: unknown;
}

// 1. Password Hashing & Verification
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// 2. JWT Session Token Management
export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d") // 7-day session
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

// 3. Helper to get active user from session in Route Handlers & Server Components
const sessionUserCache = new Map<string, { user: any; expiry: number }>();

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload?.userId) return null;

    const now = Date.now();
    const cached = sessionUserCache.get(payload.userId);
    if (cached && cached.expiry > now) {
      return cached.user;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        tenantId: true,
        realFullName: true,
        loginEmail: true,
        role: true,
        approvalStatus: true,
        isActive: true,
        assignedBrandId: true,
        assignedBrandName: true,
        assignedBrandIds: true,
        westernPersonaName: true,
        westernPersonaTitle: true,
        virtualPhoneDid: true,
        brandEmail: true,
        maxConcurrentChats: true,
        monthlyDepositTarget: true,
        monthlyLeadTarget: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user || !user.isActive) {
      sessionUserCache.delete(payload.userId);
      return null;
    }

    sessionUserCache.set(payload.userId, { user, expiry: now + 5000 });
    return user;
  } catch {
    return null;
  }
}
