import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { OrderReceiptClient } from "@/components/storefront/OrderReceiptClient";
import { BespokeMeasurements } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const serialized = {
    orderNumber: order.orderNumber,
    channel: order.channel,
    status: order.status,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingZone: order.shippingZone,
    shippingAddress: order.shippingAddress,
    city: order.city,
    country: order.country,
    currency: order.currency,
    subtotalNgn: order.subtotalNgn,
    shippingFeeNgn: order.shippingFeeNgn,
    discountNgn: order.discountNgn,
    totalNgn: order.totalNgn,
    displayTotal: order.displayTotal,
    paystackReference: order.paystackReference,
    paystackChannel: order.paystackChannel,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((it) => ({
      id: it.id,
      productName: it.productName,
      size: it.size,
      quantity: it.quantity,
      unitPriceNgn: it.unitPriceNgn,
      isBespoke: it.isBespoke,
      bespokeMeasurements: (it.bespokeMeasurements as BespokeMeasurements | null) ?? null,
    })),
  };

  return (
    <StorefrontShell>
      <Suspense fallback={<div className="py-36 text-center text-sm text-[#5E554B]">Loading Receipt...</div>}>
        <OrderReceiptClient initialOrder={serialized} />
      </Suspense>
    </StorefrontShell>
  );
}
