import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/services/auth.service";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ session: null }, { status: 401 });
  }
  return NextResponse.json({ session });
}
