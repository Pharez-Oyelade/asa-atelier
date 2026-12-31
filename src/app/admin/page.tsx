"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowUpRight, MessageCircle, Ruler, ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface OverviewResponse {
  session: { name: string; isDemo: boolean };
  kpis: {
    totalRevenueNgn: number;
    diasporaRevenueNgn: number;
    diasporaSharePct: number;
    totalOrders: number;
    paystackOrderCount: number;
    whatsappOrderCount: number;
    paystackRevenueNgn: number;
    whatsappRevenueNgn: number;
    bespokeOrderCount: number;
    bespokeRatioPct: number;
    waitlistCount: number;
    unrealizedWaitlistNgn: number;
  };
  channelSplit: { paystackPct: number; whatsappPct: number };
  lowStockAlerts: Array<{
    id: string;
    slug: string;
    name: string;
    subtitle: string;
    batchCode: string;
    batchTotal: number;
    stockCount: number;
    waitlistCount: number;
    priceNgn: number;
  }>;
  topWaitlistDemand: Array<{
    productId: string;
    slug: string;
    name: string;
    stockCount: number;
    count: number;
    unrealizedNgn: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    channel: string;
    status: string;
    customerName: string;
    city: string;
    country: string;
    displayTotal: string;
    totalNgn: number;
    createdAt: string;
    items: Array<{ isBespoke: boolean }>;
  }>;
}

const ngn = (n: number) => `₦${new Intl.NumberFormat("en-NG").format(n)}`;

export default function AdminOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => {
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        return res.json();
      })
      .then((json: OverviewResponse | null) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] text-sm text-[#5E554B]">
        Loading Atelier Studio...
      </div>
    );
  }

  const { kpis, channelSplit, lowStockAlerts, topWaitlistDemand, recentOrders } = data;

  return (
    <AdminShell
      isDemo={data.session.isDemo}
      title="Atelier Conversion Pulse"
      subtitle="Live revenue, Paystack vs. WhatsApp Concierge split, bespoke demand, and batch inventory"
    >
      {/* KPI Strip (Ledger-Room Aligned Tabular Values) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-4">
          <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#5E554B]">
            Total Captured Revenue
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#141210]">
            {ngn(kpis.totalRevenueNgn)}
          </p>
          <p className="mt-1 text-xs text-[#8C5A3C] tabular-nums">
            {kpis.diasporaSharePct}% Diaspora UK/US ({ngn(kpis.diasporaRevenueNgn)})
          </p>
        </div>

        <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-4">
          <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#5E554B]">
            Orders Across Channels
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#141210]">
            {kpis.totalOrders}
          </p>
          <p className="mt-1 text-xs text-[#5E554B] tabular-nums">
            {kpis.paystackOrderCount} Paystack · {kpis.whatsappOrderCount} WhatsApp Concierge
          </p>
        </div>

        <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-4">
          <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#5E554B]">
            Bespoke Tailoring Queue
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#141210]">
            {kpis.bespokeOrderCount} orders
          </p>
          <p className="mt-1 text-xs text-[#8C5A3C] tabular-nums">
            {kpis.bespokeRatioPct}% of buyers submitted custom measurements
          </p>
        </div>

        <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-4">
          <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#5E554B]">
            Waitlist Restock Demand
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#141210]">
            {ngn(kpis.unrealizedWaitlistNgn)}
          </p>
          <p className="mt-1 text-xs text-[#5E554B] tabular-nums">
            {kpis.waitlistCount} buyers awaiting Batch 02 cut
          </p>
        </div>
      </div>

      {/* Middle Analytical Row: Paystack vs WhatsApp Split + Low-Stock Batch Alerts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Channel Conversion Breakdown */}
        <div className="border border-[#141210]/12 bg-white/60 p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#141210]">
                Paystack vs. WhatsApp Concierge Conversion Split
              </h2>
              <p className="text-xs text-[#5E554B]">
                Every WhatsApp buyer is logged before leaving the storefront — zero lost DM orders.
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8C5A3C] hover:text-[#141210]"
            >
              Full Ledger
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Stacked Proportion Bar */}
          <div className="mt-5 flex h-5 w-full overflow-hidden border border-[#141210]/10">
            <div
              style={{ width: `${channelSplit.paystackPct}%` }}
              className="bg-[#141210] transition-all"
              title={`Paystack ${channelSplit.paystackPct}%`}
            />
            <div
              style={{ width: `${channelSplit.whatsappPct}%` }}
              className="bg-[#8C5A3C] transition-all"
              title={`WhatsApp Concierge ${channelSplit.whatsappPct}%`}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border border-[#141210]/10 bg-[#EFE9DF]/50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#141210]">
                  <ShieldCheck className="h-4 w-4 text-[#141210]" />
                  Instant Paystack
                </span>
                <span className="font-semibold tabular-nums">{channelSplit.paystackPct}%</span>
              </div>
              <p className="mt-2 text-lg font-semibold tabular-nums text-[#141210]">
                {ngn(kpis.paystackRevenueNgn)}
              </p>
              <p className="text-xs text-[#5E554B] tabular-nums">
                {kpis.paystackOrderCount} settled online orders
              </p>
            </div>

            <div className="border border-[#141210]/10 bg-[#EFE9DF]/50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#8C5A3C]">
                  <MessageCircle className="h-4 w-4 text-[#8C5A3C]" />
                  WhatsApp Concierge
                </span>
                <span className="font-semibold tabular-nums">{channelSplit.whatsappPct}%</span>
              </div>
              <p className="mt-2 text-lg font-semibold tabular-nums text-[#141210]">
                {ngn(kpis.whatsappRevenueNgn)}
              </p>
              <p className="text-xs text-[#5E554B] tabular-nums">
                {kpis.whatsappOrderCount} captured concierge intents
              </p>
            </div>
          </div>
        </div>

        {/* Low-Stock Batch & Waitlist Alerts */}
        <div className="border border-[#141210]/12 bg-white/60 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#141210]">
              <AlertTriangle className="h-4 w-4 text-[#8C5A3C]" />
              Low-Stock Batch &amp; Restock Signals
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[#8C5A3C] hover:text-[#141210]"
            >
              Manage Stock
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-[#141210]/10 text-xs">
            {lowStockAlerts.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="font-medium text-[#141210]">{item.name}</p>
                  <p className="text-[#5E554B]">
                    {item.batchCode} · {item.subtitle}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p
                    className={`font-semibold ${
                      item.stockCount === 0 ? "text-[#9F2D20]" : "text-[#8C5A3C]"
                    }`}
                  >
                    {item.stockCount === 0
                      ? "0 left (Sold Out)"
                      : `${item.stockCount} of ${item.batchTotal} left`}
                  </p>
                  <p className="text-[#5E554B]">{item.waitlistCount} waiting</p>
                </div>
              </li>
            ))}
          </ul>

          {topWaitlistDemand.length > 0 && (
            <div className="mt-4 border-t border-[#141210]/10 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5E554B]">Top Restock Demand</span>
                <Link href="/admin/waitlist" className="font-medium text-[#8C5A3C] hover:underline">
                  {topWaitlistDemand[0].name} ({topWaitlistDemand[0].count} buyers ·{" "}
                  {ngn(topWaitlistDemand[0].unrealizedNgn)})
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Ledger Table */}
      <div className="mt-6 border border-[#141210]/12 bg-white/65">
        <div className="flex items-center justify-between border-b border-[#141210]/10 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-[#141210]">Recent Atelier Orders</h2>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-[#8C5A3C] hover:text-[#141210]"
          >
            Open Tailoring Desk →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-[#141210]/10 bg-[#EFE9DF] text-[#3D352E]">
              <tr>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium">Channel</th>
                <th className="px-4 py-3 font-medium">Fit</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141210]/8">
              {recentOrders.map((ord) => {
                const hasBespoke = ord.items.some((i) => i.isBespoke);
                return (
                  <tr key={ord.id} className="hover:bg-[#EFE9DF]/40">
                    <td className="px-4 py-3 font-medium text-[#141210]">{ord.orderNumber}</td>
                    <td className="px-4 py-3 text-[#141210]">{ord.customerName}</td>
                    <td className="px-4 py-3 text-[#5E554B]">
                      {ord.city}, {ord.country}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-medium ${
                          ord.channel === "PAYSTACK"
                            ? "bg-[#141210] text-[#F7F3EC]"
                            : "bg-[#8C5A3C]/15 text-[#8C5A3C]"
                        }`}
                      >
                        {ord.channel === "PAYSTACK" ? "Paystack" : "WhatsApp"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {hasBespoke ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#8C5A3C]">
                          <Ruler className="h-3 w-3" />
                          Bespoke
                        </span>
                      ) : (
                        <span className="text-[#5E554B]">RTW</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#3D352E]">{ord.status.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#141210]">
                      {ord.displayTotal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
