import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  authenticateOwner,
  signAdminToken,
} from "@/server/services/auth.service";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);
    const session = await authenticateOwner(email, password);

    if (!session) {
      return NextResponse.json(
        { error: "Invalid Atelier credentials." },
        { status: 401 }
      );
    }

    const token = await signAdminToken(session);
    const response = NextResponse.json({ session });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }
}
