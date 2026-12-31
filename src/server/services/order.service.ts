import { z } from "zod";
import { OrderChannel, OrderStatus, Prisma } from "@prisma/client";
import { BRAND_CONFIG, CurrencyCode, ShippingZoneId } from "@/config/brand";
import { prisma } from "@/server/db/prisma";
import { computeOrderPricing, formatMoney, toPaystackKobo } from "@/server/services/currency.service";
import {
  initializePaystackTransaction,
  verifyPaystackTransaction,
} from "@/server/services/paystack.service";

export const bespokeMeasurementSchema = z.object({
  unit: z.enum(["in", "cm"]),
  height: z.string().trim().min(1).max(32),
  bustChest: z.string().trim().min(1).max(32),
  waist: z.string().trim().min(1).max(32),
  hip: z.string().trim().min(1).max(32),
  hollowToHem: z.string().trim().min(1).max(32),
  fitNotes: z.string().trim().max(400).optional(),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  size: z.string().trim().min(1).max(24),
  quantity: z.number().int().min(1).max(10),
  isBespoke: z.boolean().default(false),
  bespokeMeasurements: bespokeMeasurementSchema.optional(),
});

export const checkoutInputSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(120),
  customerEmail: z.string().trim().email("Valid email is required"),
  customerPhone: z.string().trim().min(7, "Phone or WhatsApp number is required").max(40),
  shippingZone: z.enum(["lagos", "nigeria", "uk_eu", "us_ca"]),
  shippingAddress: z.string().trim().min(4, "Delivery address is required").max(260),
  city: z.string().trim().min(2, "City is required").max(80),
  country: z.string().trim().min(2, "Country is required").max(80),
  currency: z.enum(["NGN", "GBP", "USD"]).default("NGN"),
  bundleDiscountApplied: z.boolean().optional().default(false),
  items: z.array(checkoutItemSchema).min(1, "Your Atelier Bag is empty"),
});

export type ValidatedCheckoutInput = z.infer<typeof checkoutInputSchema>;

async function generateOrderNumber(): Promise<string> {
  const count = await prisma.order.count();
  const suffix = String(count + 101).padStart(4, "0");
  const rand = Math.floor(10 + Math.random() * 89);
  return `ASA-26-${suffix}${rand}`;
}

async function resolveAndValidateItems(items: ValidatedCheckoutInput["items"]) {
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  let subtotalNgn = 0;
  const resolved = items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) {
      throw new Error(`Selected piece is no longer available (${item.productId}).`);
    }
    if (product.stockCount < item.quantity) {
      throw new Error(
        product.stockCount === 0
          ? `${product.name} is currently edition complete (sold out). Please join the waitlist.`
          : `Only ${product.stockCount} piece(s) remaining for ${product.name}.`
      );
    }
    subtotalNgn += product.priceNgn * item.quantity;
    return {
      product,
      size: item.isBespoke ? "BESPOKE" : item.size,
      quantity: item.quantity,
      isBespoke: item.isBespoke,
      bespokeMeasurements: item.bespokeMeasurements,
    };
  });

  return { resolved, subtotalNgn };
}

export function buildWhatsAppSummary(params: {
  orderNumber: string;
  customerName: string;
  shippingLabel: string;
  shippingAddress: string;
  city: string;
  country: string;
  currency: CurrencyCode;
  displayTotal: string;
  discountNgn: number;
  items: Array<{
    productName: string;
    size: string;
    quantity: number;
    unitPriceNgn: number;
    isBespoke: boolean;
    bespokeMeasurements?: z.infer<typeof bespokeMeasurementSchema>;
  }>;
}): { text: string; url: string } {
  const lines: string[] = [
    `Hello ${BRAND_CONFIG.name} Atelier Concierge,`,
    `I would like to confirm my order reference *${params.orderNumber}*.`,
    ``,
    `*Pieces Selected:*`,
  ];

  params.items.forEach((item, idx) => {
    const price = formatMoney(item.unitPriceNgn * item.quantity, params.currency);
    lines.push(
      `${idx + 1}. ${item.productName} — Size: ${item.isBespoke ? "Bespoke Atelier Tailoring" : item.size} × ${item.quantity} (${price})`
    );
    if (item.isBespoke && item.bespokeMeasurements) {
      const m = item.bespokeMeasurements;
      lines.push(
        `   • Measurements (${m.unit}): Height ${m.height}, Bust/Chest ${m.bustChest}, Waist ${m.waist}, Hip ${m.hip}, Hollow-to-Hem ${m.hollowToHem}${m.fitNotes ? ` | Notes: ${m.fitNotes}` : ""}`
      );
    }
  });

  lines.push(``);
  if (params.discountNgn > 0) {
    lines.push(
      `*Silhouette Bundle Savings (10%):* -${formatMoney(params.discountNgn, params.currency)}`
    );
  }
  lines.push(`*Order Total:* ${params.displayTotal}`);
  lines.push(`*Delivery:* ${params.shippingLabel}`);
  lines.push(`*Destination:* ${params.shippingAddress}, ${params.city}, ${params.country}`);
  lines.push(`*Client:* ${params.customerName}`);

  const text = lines.join("\n");
  const phone = BRAND_CONFIG.whatsappNumber.replace(/[^\d]/g, "");
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return { text, url };
}

export async function createPaystackCheckoutOrder(
  rawInput: unknown,
  originUrl: string
) {
  const input = checkoutInputSchema.parse(rawInput);
  const { resolved, subtotalNgn } = await resolveAndValidateItems(input.items);

  const pricing = computeOrderPricing({
    subtotalNgn,
    shippingZone: input.shippingZone as ShippingZoneId,
    currency: input.currency as CurrencyCode,
    bundleDiscountApplied: input.bundleDiscountApplied,
  });

  const orderNumber = await generateOrderNumber();
  const reference = `ASA_PS_${orderNumber.replace(/[^A-Z0-9]/g, "")}_${Date.now().toString().slice(-4)}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      channel: OrderChannel.PAYSTACK,
      status: OrderStatus.PENDING_PAYMENT,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      shippingZone: pricing.shippingZone,
      shippingAddress: input.shippingAddress,
      city: input.city,
      country: input.country,
      currency: pricing.currency,
      subtotalNgn: pricing.subtotalNgn,
      shippingFeeNgn: pricing.shippingFeeNgn,
      discountNgn: pricing.discountNgn,
      totalNgn: pricing.totalNgn,
      displayTotal: pricing.displayTotal,
      paystackReference: reference,
      items: {
        create: resolved.map((r) => ({
          productId: r.product.id,
          productName: `${r.product.name} — ${r.product.subtitle}`,
          size: r.size,
          quantity: r.quantity,
          unitPriceNgn: r.product.priceNgn,
          isBespoke: r.isBespoke,
          bespokeMeasurements: r.bespokeMeasurements
            ? (r.bespokeMeasurements as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        })),
      },
    },
    include: { items: true },
  });

  const paystack = await initializePaystackTransaction({
    email: input.customerEmail,
    amountKobo: toPaystackKobo(pricing.totalNgn),
    reference,
    callbackUrl: `${originUrl}/order/${order.orderNumber}?reference=${encodeURIComponent(reference)}`,
    metadata: {
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      currency: order.currency,
    },
  });

  return { order, pricing, paystack };
}

export async function finalizePaystackOrder(params: {
  reference: string;
  simulatorToken?: string;
  simulatorChannel?: string;
}) {
  const existing = await prisma.order.findUnique({
    where: { paystackReference: params.reference },
    include: { items: true },
  });

  if (!existing) {
    throw new Error("Order not found for this payment reference.");
  }

  // Idempotent: if already paid, return directly without double-decrementing stock
  if (
    existing.status === OrderStatus.PAID ||
    existing.status === OrderStatus.IN_ATELIER_TAILORING ||
    existing.status === OrderStatus.DISPATCHED ||
    existing.status === OrderStatus.DELIVERED
  ) {
    return { order: existing, alreadyProcessed: true };
  }

  const verification = await verifyPaystackTransaction({
    reference: params.reference,
    expectedAmountKobo: toPaystackKobo(existing.totalNgn),
    simulatorToken: params.simulatorToken,
    simulatorChannel: params.simulatorChannel,
  });

  if (!verification.verified) {
    throw new Error(verification.gatewayMessage || "Payment verification failed.");
  }

  const hasBespoke = existing.items.some((it) => it.isBespoke);

  const updatedOrder = await prisma.$transaction(async (tx) => {
    for (const item of existing.items) {
      const prod = await tx.product.findUnique({ where: { id: item.productId } });
      if (prod && prod.stockCount > 0) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockCount: Math.max(0, prod.stockCount - item.quantity),
          },
        });
      }
    }

    return tx.order.update({
      where: { id: existing.id },
      data: {
        status: hasBespoke ? OrderStatus.IN_ATELIER_TAILORING : OrderStatus.PAID,
        paystackChannel: verification.channel,
      },
      include: { items: true },
    });
  });

  return { order: updatedOrder, alreadyProcessed: false, verification };
}

export async function createWhatsAppConciergeOrder(rawInput: unknown) {
  const input = checkoutInputSchema.parse(rawInput);
  const { resolved, subtotalNgn } = await resolveAndValidateItems(input.items);

  const pricing = computeOrderPricing({
    subtotalNgn,
    shippingZone: input.shippingZone as ShippingZoneId,
    currency: input.currency as CurrencyCode,
    bundleDiscountApplied: input.bundleDiscountApplied,
  });

  const orderNumber = await generateOrderNumber();

  const summary = buildWhatsAppSummary({
    orderNumber,
    customerName: input.customerName,
    shippingLabel: pricing.shippingLabel,
    shippingAddress: input.shippingAddress,
    city: input.city,
    country: input.country,
    currency: pricing.currency,
    displayTotal: pricing.displayTotal,
    discountNgn: pricing.discountNgn,
    items: resolved.map((r) => ({
      productName: `${r.product.name} (${r.product.subtitle})`,
      size: r.size,
      quantity: r.quantity,
      unitPriceNgn: r.product.priceNgn,
      isBespoke: r.isBespoke,
      bespokeMeasurements: r.bespokeMeasurements,
    })),
  });

  const order = await prisma.order.create({
    data: {
      orderNumber,
      channel: OrderChannel.WHATSAPP_CONCIERGE,
      status: OrderStatus.WHATSAPP_INITIATED,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      shippingZone: pricing.shippingZone,
      shippingAddress: input.shippingAddress,
      city: input.city,
      country: input.country,
      currency: pricing.currency,
      subtotalNgn: pricing.subtotalNgn,
      shippingFeeNgn: pricing.shippingFeeNgn,
      discountNgn: pricing.discountNgn,
      totalNgn: pricing.totalNgn,
      displayTotal: pricing.displayTotal,
      whatsappPayload: summary.text,
      items: {
        create: resolved.map((r) => ({
          productId: r.product.id,
          productName: `${r.product.name} — ${r.product.subtitle}`,
          size: r.size,
          quantity: r.quantity,
          unitPriceNgn: r.product.priceNgn,
          isBespoke: r.isBespoke,
          bespokeMeasurements: r.bespokeMeasurements
            ? (r.bespokeMeasurements as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        })),
      },
    },
    include: { items: true },
  });

  return {
    order,
    pricing,
    whatsappUrl: summary.url,
    whatsappMessage: summary.text,
  };
}
