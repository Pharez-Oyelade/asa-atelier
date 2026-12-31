import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getAdminSession } from "@/server/services/auth.service";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entries = await prisma.waitlistEntry.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: {
          id: true,
          slug: true,
          name: true,
          subtitle: true,
          priceNgn: true,
          batchCode: true,
          stockCount: true,
          primaryImage: true,
        },
      },
    },
  });

  return NextResponse.json({ entries, isDemo: session.isDemo });
}
