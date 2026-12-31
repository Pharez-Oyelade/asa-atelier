"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Printer, Ruler } from "lucide-react";
import { getShippingZone } from "@/lib/format";
import { ShippingZoneId } from "@/config/brand";
import { BespokeMeasurements } from "@/lib/types";

interface OrderDetail {
  orderNumber: string;
  channel: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingZone: string;
  shippingAddress: string;
  city: string;
  country: string;
  currency: string;
  subtotalNgn: number;
  shippingFeeNgn: number;
  discountNgn: number;
  totalNgn: number;
  displayTotal: string;
  paystackReference: string | null;
  paystackChannel: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    quantity: number;
    unitPriceNgn: number;
    isBespoke: boolean;
    bespokeMeasurements: BespokeMeasurements | null;
  }>;
}

export function OrderReceiptClient({ initialOrder }: { initialOrder: OrderDetail }) {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<OrderDetail>(initialOrder);
  const [verifying, setVerifying] = useState(false);

  const callbackRef = searchParams.get("reference") || searchParams.get("trxref");

  useEffect(() => {
    if (!callbackRef || order.status !== "PENDING_PAYMENT") return;
    setVerifying(true);
    fetch(`/api/checkout/paystack/verify?reference=${encodeURIComponent(callbackRef)}`)
      .then((r) => r.json())
      .then((json: { order?: OrderDetail }) => {
        if (json.order) setOrder(json.order);
      })
      .catch(() => undefined)
      .finally(() => setVerifying(false));
  }, [callbackRef, order.status]);

  const zone = getShippingZone(order.shippingZone as ShippingZoneId);

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-8 lg:pt-32">
      <div className="border border-[#141210]/15 bg-[#EFE9DF]/65 p-7 sm:p-11">
        <div className="flex flex-col justify-between gap-4 border-b border-[#141210]/12 pb-6 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-[#8C5A3C]">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
              <span className="text-xs font-medium tracking-[0.14em] uppercase">
                {verifying ? "Verifying Settlement..." : order.status.replace(/_/g, " ")}
              </span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-normal text-[#141210]">
              Thank you, {order.customerName.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-[#5E554B] tabular-nums">
              Atelier Order <span className="font-medium text-[#141210]">{order.orderNumber}</span> ·{" "}
              {new Date(order.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#141210]/25 px-4 text-xs font-medium tracking-[0.08em] uppercase text-[#141210] hover:bg-[#141210] hover:text-[#F7F3EC] print:hidden"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Receipt
          </button>
        </div>

        {/* Pieces & Bespoke Spec Sheets */}
        <div className="mt-7">
          <h2 className="text-xs font-medium tracking-[0.12em] uppercase text-[#8C5A3C]">
            Reserved Pieces
          </h2>
          <ul className="mt-4 divide-y divide-[#141210]/10">
            {order.items.map((item) => (
              <li key={item.id} className="py-4 first:pt-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl text-[#141210]">{item.productName}</p>
                    <p className="text-xs text-[#5E554B]">
                      {item.isBespoke ? "Bespoke Atelier Tailoring" : `Standard Size ${item.size}`} ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums text-[#141210]">
                    ₦{new Intl.NumberFormat("en-NG").format(item.unitPriceNgn * item.quantity)}
                  </p>
                </div>

                {item.isBespoke && item.bespokeMeasurements && (
                  <div className="mt-3 border border-[#8C5A3C]/25 bg-[#F7F3EC] p-4 text-xs">
                    <p className="inline-flex items-center gap-1.5 font-medium text-[#8C5A3C]">
                      <Ruler className="h-3.5 w-3.5" />
                      Bespoke Tailoring Spec ({item.bespokeMeasurements.unit})
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums text-[#3D352E] sm:grid-cols-5">
                      <span>Height: {item.bespokeMeasurements.height}</span>
                      <span>Bust/Chest: {item.bespokeMeasurements.bustChest}</span>
                      <span>Waist: {item.bespokeMeasurements.waist}</span>
                      <span>Hip: {item.bespokeMeasurements.hip}</span>
                      <span>Hem: {item.bespokeMeasurements.hollowToHem}</span>
                    </div>
                    {item.bespokeMeasurements.fitNotes && (
                      <p className="mt-2 text-[#5E554B]">
                        Notes: {item.bespokeMeasurements.fitNotes}
                      </p>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Delivery & Settlement Details */}
        <div className="mt-7 grid grid-cols-1 gap-6 border-t border-[#141210]/12 pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#8C5A3C]">
              Dispatch Destination
            </p>
            <p className="mt-2 font-medium text-[#141210]">{order.customerName}</p>
            <p className="text-[#5E554B]">{order.shippingAddress}</p>
            <p className="text-[#5E554B]">
              {order.city}, {order.country}
            </p>
            <p className="mt-1 text-xs text-[#3D352E]">
              {zone.label} ({zone.etaDays})
            </p>
          </div>
          <div className="space-y-1.5 tabular-nums sm:text-right">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#8C5A3C]">
              Settlement Summary
            </p>
            <p className="mt-2 text-xs text-[#5E554B]">
              Channel:{" "}
              <span className="font-medium text-[#141210]">
                {order.channel === "PAYSTACK"
                  ? `Paystack (${order.paystackChannel || "Verified"})`
                  : "WhatsApp Private Concierge"}
              </span>
            </p>
            {order.discountNgn > 0 && (
              <p className="text-xs text-[#8C5A3C]">
                Silhouette Savings: -₦{new Intl.NumberFormat("en-NG").format(order.discountNgn)}
              </p>
            )}
            <p className="text-xl font-semibold text-[#141210]">
              Total: {order.displayTotal}
            </p>
            <p className="text-xs text-[#5E554B]">
              (₦{new Intl.NumberFormat("en-NG").format(order.totalNgn)})
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[#141210]/12 pt-6 print:hidden">
          <Link
            href="/collections"
            className="inline-flex min-h-[46px] items-center bg-[#141210] px-7 text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] hover:bg-[#3D352E]"
          >
            Continue Exploring Collection 01
          </Link>
        </div>
      </div>
    </div>
  );
}
