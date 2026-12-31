"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, MessageCircle, Ruler } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { BespokeMeasurements } from "@/lib/types";

interface AdminOrder {
  id: string;
  orderNumber: string;
  channel: "PAYSTACK" | "WHATSAPP_CONCIERGE";
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingZone: string;
  shippingAddress: string;
  city: string;
  country: string;
  currency: string;
  totalNgn: number;
  displayTotal: string;
  whatsappPayload: string | null;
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

const STATUSES = [
  "PENDING_PAYMENT",
  "WHATSAPP_INITIATED",
  "PAID",
  "IN_ATELIER_TAILORING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [channelFilter, setChannelFilter] = useState<string>("ALL");
  const [bespokeOnly, setBespokeOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (channelFilter !== "ALL") params.set("channel", channelFilter);
    if (bespokeOnly) params.set("bespoke", "true");
    const res = await fetch(`/api/admin/orders?${params.toString()}`);
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const json = (await res.json()) as { orders?: AdminOrder[]; isDemo?: boolean };
    setOrders(json.orders || []);
    setIsDemo(Boolean(json.isDemo));
    setLoading(false);
  }, [channelFilter, bespokeOnly, router]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setNotice(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = (await res.json()) as { order?: AdminOrder; notice?: string; error?: string };
    if (res.ok && json.order) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: json.order!.status } : o))
      );
      if (json.notice) setNotice(json.notice);
    }
  };

  return (
    <AdminShell
      isDemo={isDemo}
      title="Orders & Bespoke Tailoring Desk"
      subtitle="Filter Paystack vs. WhatsApp Concierge orders and inspect tailor-ready measurement spec sheets"
    >
      {/* Shared Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#141210]/12 bg-[#EFE9DF]/70 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "All Channels" },
            { id: "PAYSTACK", label: "Paystack Instant" },
            { id: "WHATSAPP_CONCIERGE", label: "WhatsApp Concierge" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setChannelFilter(tab.id)}
              className={`min-h-[38px] cursor-pointer border px-3.5 text-xs font-medium transition-colors ${
                channelFilter === tab.id
                  ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                  : "border-[#141210]/15 bg-[#F7F3EC] text-[#141210] hover:border-[#141210]"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setBespokeOnly((v) => !v)}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-3.5 text-xs font-medium transition-colors ${
              bespokeOnly
                ? "border-[#8C5A3C] bg-[#8C5A3C] text-[#F7F3EC]"
                : "border-[#141210]/15 bg-[#F7F3EC] text-[#8C5A3C] hover:border-[#8C5A3C]"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            Bespoke Measurements Only
          </button>
        </div>

        <p className="text-xs text-[#5E554B] tabular-nums">{orders.length} order(s) shown</p>
      </div>

      {notice && (
        <div className="mt-4 border border-[#8C5A3C]/35 bg-[#8C5A3C]/10 px-4 py-2.5 text-xs text-[#8C5A3C]">
          {notice}
        </div>
      )}

      {/* Orders Ledger */}
      <div className="mt-4 border border-[#141210]/12 bg-white/70">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#5E554B]">Loading orders ledger...</div>
        ) : (
          <div className="divide-y divide-[#141210]/10">
            {orders.map((order) => {
              const expanded = expandedId === order.id;
              const bespokeItems = order.items.filter((i) => i.isBespoke);
              return (
                <div key={order.id} className="p-4 transition-colors hover:bg-[#EFE9DF]/30">
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : order.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold tabular-nums text-[#141210] hover:text-[#8C5A3C]"
                      >
                        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        {order.orderNumber}
                      </button>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-medium ${
                          order.channel === "PAYSTACK"
                            ? "bg-[#141210] text-[#F7F3EC]"
                            : "bg-[#8C5A3C]/15 text-[#8C5A3C]"
                        }`}
                      >
                        {order.channel === "PAYSTACK" ? "Paystack" : "WhatsApp Concierge"}
                      </span>
                      {bespokeItems.length > 0 && (
                        <span className="inline-flex items-center gap-1 border border-[#8C5A3C]/35 bg-[#EFE9DF] px-2 py-0.5 text-[11px] font-medium text-[#8C5A3C]">
                          <Ruler className="h-3 w-3" />
                          {bespokeItems.length} Bespoke Spec
                        </span>
                      )}
                      <span className="text-xs text-[#3D352E]">{order.customerName}</span>
                      <span className="text-xs text-[#5E554B]">
                        {order.city}, {order.country}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-[#141210]">
                        {order.displayTotal}
                      </span>
                      <select
                        aria-label={`Update status for ${order.orderNumber}`}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="min-h-[36px] cursor-pointer border border-[#141210]/18 bg-[#F7F3EC] px-2.5 text-xs text-[#141210]"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Expanded Tailor-Ready Spec Sheet & Concierge Payload */}
                  {expanded && (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#141210]/10 pt-4 lg:grid-cols-12">
                      <div className="space-y-3 lg:col-span-8">
                        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#8C5A3C]">
                          Garments &amp; Tailor Spec Sheet
                        </p>
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="border border-[#141210]/12 bg-[#F7F3EC] p-3.5 text-xs"
                          >
                            <div className="flex justify-between">
                              <span className="font-semibold text-[#141210]">
                                {item.productName} —{" "}
                                {item.isBespoke ? "Bespoke Cut" : `Size ${item.size}`} × {item.quantity}
                              </span>
                              <span className="tabular-nums text-[#3D352E]">
                                ₦{new Intl.NumberFormat("en-NG").format(item.unitPriceNgn * item.quantity)}
                              </span>
                            </div>

                            {item.isBespoke && item.bespokeMeasurements && (
                              <div className="mt-3 overflow-x-auto border border-[#8C5A3C]/25 bg-white/80">
                                <table className="w-full text-left text-[11px] tabular-nums">
                                  <thead className="bg-[#EFE9DF] text-[#3D352E]">
                                    <tr>
                                      <th className="px-2.5 py-1.5">Unit</th>
                                      <th className="px-2.5 py-1.5">Height</th>
                                      <th className="px-2.5 py-1.5">Bust / Chest</th>
                                      <th className="px-2.5 py-1.5">Waist</th>
                                      <th className="px-2.5 py-1.5">Hip</th>
                                      <th className="px-2.5 py-1.5">Hollow-to-Hem</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td className="px-2.5 py-2 uppercase">{item.bespokeMeasurements.unit}</td>
                                      <td className="px-2.5 py-2 font-medium">{item.bespokeMeasurements.height}</td>
                                      <td className="px-2.5 py-2 font-medium">{item.bespokeMeasurements.bustChest}</td>
                                      <td className="px-2.5 py-2 font-medium">{item.bespokeMeasurements.waist}</td>
                                      <td className="px-2.5 py-2 font-medium">{item.bespokeMeasurements.hip}</td>
                                      <td className="px-2.5 py-2 font-medium">{item.bespokeMeasurements.hollowToHem}</td>
                                    </tr>
                                  </tbody>
                                </table>
                                {item.bespokeMeasurements.fitNotes && (
                                  <p className="border-t border-[#141210]/8 px-2.5 py-2 text-[11px] text-[#5E554B]">
                                    Tailor Note: {item.bespokeMeasurements.fitNotes}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="space-y-3 lg:col-span-4">
                        <div className="border border-[#141210]/12 bg-[#EFE9DF]/60 p-3.5 text-xs">
                          <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#8C5A3C]">
                            Client Contact &amp; Dispatch
                          </p>
                          <p className="mt-2 font-medium text-[#141210]">{order.customerName}</p>
                          <p className="text-[#5E554B]">{order.customerEmail}</p>
                          <p className="text-[#5E554B] tabular-nums">{order.customerPhone}</p>
                          <p className="mt-2 text-[#3D352E]">
                            {order.shippingAddress}, {order.city}, {order.country}
                          </p>
                        </div>

                        {order.whatsappPayload && (
                          <div className="border border-[#8C5A3C]/25 bg-[#F7F3EC] p-3.5 text-xs">
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#8C5A3C]">
                              <MessageCircle className="h-3.5 w-3.5" />
                              Logged WhatsApp Summary
                            </p>
                            <pre className="mt-2 whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-[#3D352E]">
                              {order.whatsappPayload}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
