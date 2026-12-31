import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET() {
  try {
    const spreads = await prisma.lookbookSpread.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        hotspots: {
          orderBy: { xPercent: "asc" },
          include: {
            product: {
              include: {
                collection: {
                  select: { id: true, slug: true, name: true, subtitle: true, season: true },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ spreads });
  } catch (error) {
    console.error("GET /api/lookbook error:", error);
    return NextResponse.json(
      { error: "Unable to load editorial lookbook." },
      { status: 500 }
    );
  }
}
