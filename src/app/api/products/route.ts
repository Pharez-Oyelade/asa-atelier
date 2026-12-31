import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort");

    const where: Record<string, unknown> = {};
    if (category && category !== "All") {
      where.category = category;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }

    const orderBy =
      sort === "price_asc"
        ? { priceNgn: "asc" as const }
        : sort === "price_desc"
          ? { priceNgn: "desc" as const }
          : { createdAt: "asc" as const };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        collection: {
          select: { id: true, slug: true, name: true, subtitle: true, season: true },
        },
        _count: { select: { waitlistEntries: true } },
      },
    });

    return NextResponse.json({
      products: products.map((p) => ({
        ...p,
        waitlistCount: p._count.waitlistEntries,
      })),
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Unable to load collection pieces." },
      { status: 500 }
    );
  }
}
