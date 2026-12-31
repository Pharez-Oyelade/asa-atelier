import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createDemoPreviewSession,
  signAdminToken,
} from "@/server/services/auth.service";

export async function POST() {
  const session = createDemoPreviewSession();
  const token = await signAdminToken(session);
  const response = NextResponse.json({ session });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
