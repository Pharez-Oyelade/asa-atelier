import { OrderChannel, OrderStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

export async function getAdminOverviewAnalytics() {
  const [orders, products, waitlistEntries] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      include: { _count: { select: { waitlistEntries: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.waitlistEntry.findMany({
      include: { product: { select: { id: true, name: true, slug: true, priceNgn: true, stockCount: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== OrderStatus.CANCELLED);
  const totalRevenueNgn = activeOrders.reduce((acc, o) => acc + o.totalNgn, 0);

  const diasporaOrders = activeOrders.filter(
    (o) => o.shippingZone === "uk_eu" || o.shippingZone === "us_ca"
  );
  const diasporaRevenueNgn = diasporaOrders.reduce((acc, o) => acc + o.totalNgn, 0);
  const diasporaSharePct =
    totalRevenueNgn > 0 ? Math.round((diasporaRevenueNgn / totalRevenueNgn) * 100) : 0;

  const paystackOrders = activeOrders.filter((o) => o.channel === OrderChannel.PAYSTACK);
  const whatsappOrders = activeOrders.filter((o) => o.channel === OrderChannel.WHATSAPP_CONCIERGE);

  const paystackRevenueNgn = paystackOrders.reduce((acc, o) => acc + o.totalNgn, 0);
  const whatsappRevenueNgn = whatsappOrders.reduce((acc, o) => acc + o.totalNgn, 0);

  const bespokeOrders = activeOrders.filter((o) => o.items.some((i) => i.isBespoke));
  const bespokeRatioPct =
    activeOrders.length > 0 ? Math.round((bespokeOrders.length / activeOrders.length) * 100) : 0;

  const unrealizedWaitlistNgn = waitlistEntries.reduce(
    (acc, entry) => acc + (entry.product?.priceNgn ?? 0),
    0
  );

  const lowStockAlerts = products
    .filter((p) => p.stockCount <= 3)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      batchCode: p.batchCode,
      batchTotal: p.batchTotal,
      stockCount: p.stockCount,
      waitlistCount: p._count.waitlistEntries,
      priceNgn: p.priceNgn,
    }));

  // Group waitlist demand by product
  const demandMap = new Map<
    string,
    {
      productId: string;
      slug: string;
      name: string;
      stockCount: number;
      priceNgn: number;
      count: number;
      unrealizedNgn: number;
    }
  >();

  for (const w of waitlistEntries) {
    if (!w.product) continue;
    const prev = demandMap.get(w.productId);
    if (prev) {
      prev.count += 1;
      prev.unrealizedNgn += w.product.priceNgn;
    } else {
      demandMap.set(w.productId, {
        productId: w.productId,
        slug: w.product.slug,
        name: w.product.name,
        stockCount: w.product.stockCount,
        priceNgn: w.product.priceNgn,
        count: 1,
        unrealizedNgn: w.product.priceNgn,
      });
    }
  }

  return {
    kpis: {
      totalRevenueNgn,
      diasporaRevenueNgn,
      diasporaSharePct,
      totalOrders: activeOrders.length,
      paystackOrderCount: paystackOrders.length,
      whatsappOrderCount: whatsappOrders.length,
      paystackRevenueNgn,
      whatsappRevenueNgn,
      bespokeOrderCount: bespokeOrders.length,
      bespokeRatioPct,
      waitlistCount: waitlistEntries.length,
      unrealizedWaitlistNgn,
    },
    channelSplit: {
      paystackPct:
        activeOrders.length > 0
          ? Math.round((paystackOrders.length / activeOrders.length) * 100)
          : 0,
      whatsappPct:
        activeOrders.length > 0
          ? Math.round((whatsappOrders.length / activeOrders.length) * 100)
          : 0,
    },
    lowStockAlerts,
    topWaitlistDemand: Array.from(demandMap.values()).sort((a, b) => b.count - a.count),
    recentOrders: orders.slice(0, 8),
  };
}
