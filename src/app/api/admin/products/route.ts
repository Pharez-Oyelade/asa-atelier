import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getAdminSession } from "@/server/services/auth.service";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().min(2).max(120),
  category: z.enum(["Womenswear", "Co-ed", "Occasion", "Resort"]),
  description: z.string().trim().min(10).max(600),
  craftStory: z.string().trim().min(10).max(600),
  fabricNotes: z.string().trim().min(4).max(300),
  careGuide: z.string().trim().min(4).max(300),
  priceNgn: z.number().int().min(10000).max(5000000),
  batchCode: z.string().trim().min(2).max(32),
  batchTotal: z.number().int().min(1).max(200),
  stockCount: z.number().int().min(0).max(200),
  primaryImage: z.string().trim().min(1).default("/images/pieces/iyalode.jpg"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      collection: { select: { name: true, slug: true } },
      _count: { select: { waitlistEntries: true, orderItems: true } },
    },
  });

  return NextResponse.json({
    products: products.map((p) => ({
      ...p,
      waitlistCount: p._count.waitlistEntries,
      orderLineCount: p._count.orderItems,
    })),
    isDemo: session.isDemo,
  });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProductSchema.parse(body);
    const slug = parsed.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    if (session.isDemo) {
      return NextResponse.json(
        {
          product: {
            id: `preview-${Date.now()}`,
            slug,
            ...parsed,
            sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
            galleryImages: [parsed.primaryImage],
            isFeatured: true,
            waitlistCount: 0,
          },
          simulated: true,
          notice: "Studio Preview Mode — new garment previewed locally without altering seed catalog.",
        },
        { status: 201 }
      );
    }

    const collection = await prisma.collection.findFirst({ where: { isActive: true } });
    if (!collection) {
      return NextResponse.json({ error: "No active collection found." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        ...parsed,
        slug: `${slug}-${Date.now().toString().slice(-3)}`,
        sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
        galleryImages: [parsed.primaryImage],
        isFeatured: true,
        collectionId: collection.id,
      },
    });

    return NextResponse.json({ product, simulated: false }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create piece.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
