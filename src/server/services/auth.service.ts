import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db/prisma";

export const ADMIN_COOKIE_NAME = "asa_atelier_session";

export interface AdminSession {
  sub: string;
  email: string;
  name: string;
  role: "OWNER" | "PREVIEW";
  isDemo: boolean;
}

function getJwtSecret(): Uint8Array {
  const raw =
    process.env.ADMIN_JWT_SECRET ||
    "asa-atelier-default-local-secret-change-in-production-2026";
  return new TextEncoder().encode(raw);
}

export async function signAdminToken(session: AdminSession): Promise<string> {
  return new SignJWT({
    email: session.email,
    name: session.name,
    role: session.role,
    isDemo: session.isDemo,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name ?? "Atelier User"),
      role: payload.role === "OWNER" ? "OWNER" : "PREVIEW",
      isDemo: Boolean(payload.isDemo),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function authenticateOwner(
  email: string,
  password: string
): Promise<AdminSession | null> {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.adminUser.findUnique({ where: { email: normalized } });
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: "OWNER",
    isDemo: false,
  };
}

export function createDemoPreviewSession(): AdminSession {
  return {
    sub: "studio-preview-guest",
    email: "preview@asa-atelier.ng",
    name: "Studio Preview Guest",
    role: "PREVIEW",
    isDemo: true,
  };
}
