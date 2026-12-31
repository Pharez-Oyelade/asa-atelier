import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";

const waitlistSchema = z.object({
  productId: z.string().min(1).optional(),
  productSlug: z.string().min(1).optional(),
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(40).optional(),
  preferredSize: z.string().trim().max(24).optional(),
  notifySms: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = waitlistSchema.parse(body);

    let product = parsed.productId
      ? await prisma.product.findUnique({ where: { id: parsed.productId } })
      : parsed.productSlug
        ? await prisma.product.findUnique({ where: { slug: parsed.productSlug } })
        : await prisma.product.findFirst({ where: { stockCount: 0 } });

    if (!product) {
      product = await prisma.product.findFirst({ orderBy: { createdAt: "asc" } });
    }
    if (!product) {
      return NextResponse.json({ error: "No eligible drop piece found." }, { status: 404 });
    }

    const entry = await prisma.waitlistEntry.create({
      data: {
        productId: product.id,
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone || null,
        preferredSize: parsed.preferredSize || "M",
        notifySms: parsed.notifySms,
      },
      include: {
        product: { select: { name: true, slug: true, batchCode: true } },
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please enter a valid name and email.", details: error.flatten() },
        { status: 400 }
      );
    }
    console.error("POST /api/waitlist error:", error);
    return NextResponse.json({ error: "Unable to join drop waitlist." }, { status: 500 });
  }
}
