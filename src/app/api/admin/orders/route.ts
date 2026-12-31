import { NextRequest, NextResponse } from "next/server";
import { OrderChannel, OrderStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getAdminSession } from "@/server/services/auth.service";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const channel = searchParams.get("channel");
    const status = searchParams.get("status");
    const bespokeOnly = searchParams.get("bespoke") === "true";

    const where: Record<string, unknown> = {};
    if (channel && Object.values(OrderChannel).includes(channel as OrderChannel)) {
      where.channel = channel;
    }
    if (status && Object.values(OrderStatus).includes(status as OrderStatus)) {
      where.status = status;
    }
    if (bespokeOnly) {
      where.items = { some: { isBespoke: true } };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { slug: true, primaryImage: true, batchCode: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders, isDemo: session.isDemo });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}
