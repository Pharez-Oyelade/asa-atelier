import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getAdminSession } from "@/server/services/auth.service";

const updateProductSchema = z.object({
  priceNgn: z.number().int().min(10000).max(5000000).optional(),
  batchCode: z.string().trim().min(2).max(32).optional(),
  batchTotal: z.number().int().min(1).max(200).optional(),
  stockCount: z.number().int().min(0).max(200).optional(),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.parse(body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Piece not found." }, { status: 404 });
    }

    if (session.isDemo) {
      return NextResponse.json({
        product: { ...existing, ...parsed },
        simulated: true,
        notice: "Studio Preview Mode — stock/price update previewed locally without altering seed catalog.",
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: parsed,
    });

    return NextResponse.json({ product: updated, simulated: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update piece.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
