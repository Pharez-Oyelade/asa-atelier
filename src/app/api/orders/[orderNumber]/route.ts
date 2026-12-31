import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: {
              select: { slug: true, primaryImage: true, subtitle: true, batchCode: true },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order reference not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET /api/orders/[orderNumber] error:", error);
    return NextResponse.json({ error: "Unable to retrieve order." }, { status: 500 });
  }
}
