import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/services/auth.service";
import { getAdminOverviewAnalytics } from "@/server/services/analytics.service";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const overview = await getAdminOverviewAnalytics();
    return NextResponse.json({ session, ...overview });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Unable to load Atelier overview." },
      { status: 500 }
    );
  }
}
