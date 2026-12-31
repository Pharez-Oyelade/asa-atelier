"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";

interface WaitlistRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  preferredSize: string | null;
  notifySms: boolean;
  createdAt: string;
  product: {
    id: string;
    slug: string;
    name: string;
    subtitle: string;
    priceNgn: number;
    batchCode: string;
    stockCount: number;
  };
}

const ngn = (n: number) => `₦${new Intl.NumberFormat("en-NG").format(n)}`;

export default function AdminWaitlistPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<WaitlistRow[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/waitlist")
      .then((res) => {
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        return res.json();
      })
      .then((json: { entries?: WaitlistRow[]; isDemo?: boolean } | null) => {
        if (json) {
          setEntries(json.entries || []);
          setIsDemo(Boolean(json.isDemo));
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { name: string; subtitle: string; stockCount: number; count: number; unrealizedNgn: number }
    >();
    for (const row of entries) {
      const prev = map.get(row.product.id);
      if (prev) {
        prev.count += 1;
        prev.unrealizedNgn += row.product.priceNgn;
      } else {
        map.set(row.product.id, {
          name: row.product.name,
          subtitle: row.product.subtitle,
          stockCount: row.product.stockCount,
          count: 1,
          unrealizedNgn: row.product.priceNgn,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [entries]);

  return (
    <AdminShell
      isDemo={isDemo}
      title="Drop Waitlist Demand"
      subtitle="Know exact restock demand and unrealized revenue before cutting Batch 02 fabric"
    >
      {/* Grouped Demand Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {grouped.map((g) => (
          <div key={g.name} className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-4 tabular-nums">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#141210]">{g.name}</span>
              <span className={g.stockCount === 0 ? "font-medium text-[#9F2D20]" : "text-[#5E554B]"}>
                {g.stockCount === 0 ? "Sold Out" : `${g.stockCount} left`}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5E554B]">{g.subtitle}</p>
            <p className="mt-3 text-xl font-semibold text-[#141210]">{g.count} waiting</p>
            <p className="text-xs text-[#8C5A3C]">Unrealized demand: {ngn(g.unrealizedNgn)}</p>
          </div>
        ))}
      </div>

      {/* Buyer Waitlist Table */}
      <div className="mt-6 overflow-x-auto border border-[#141210]/12 bg-white/70">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#5E554B]">Loading waitlist entries...</div>
        ) : (
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-[#141210]/10 bg-[#EFE9DF] text-[#3D352E]">
              <tr>
                <th className="px-4 py-3 font-medium">Buyer</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">WhatsApp / SMS</th>
                <th className="px-4 py-3 font-medium">Requested Piece</th>
                <th className="px-4 py-3 font-medium">Preferred Fit</th>
                <th className="px-4 py-3 font-medium">SMS Alert</th>
                <th className="px-4 py-3 text-right font-medium">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141210]/8">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#EFE9DF]/35">
                  <td className="px-4 py-3 font-medium text-[#141210]">{entry.name}</td>
                  <td className="px-4 py-3 text-[#5E554B]">{entry.email}</td>
                  <td className="px-4 py-3 text-[#3D352E]">{entry.phone || "—"}</td>
                  <td className="px-4 py-3 font-medium text-[#141210]">{entry.product.name}</td>
                  <td className="px-4 py-3 text-[#8C5A3C]">{entry.preferredSize || "M"}</td>
                  <td className="px-4 py-3 text-[#3D352E]">{entry.notifySms ? "Opted In" : "Email Only"}</td>
                  <td className="px-4 py-3 text-right text-[#5E554B]">
                    {new Date(entry.createdAt).toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
