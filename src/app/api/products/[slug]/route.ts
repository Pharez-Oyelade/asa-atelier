import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        collection: {
          select: { id: true, slug: true, name: true, subtitle: true, season: true },
        },
        _count: { select: { waitlistEntries: true } },
        lookbookHotspots: {
          include: {
            spread: {
              select: { id: true, slug: true, title: true, imageUrl: true, bundleSavePct: true },
            },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Piece not found." }, { status: 404 });
    }

    return NextResponse.json({
      product: {
        ...product,
        waitlistCount: product._count.waitlistEntries,
      },
    });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Unable to load piece." }, { status: 500 });
  }
}
