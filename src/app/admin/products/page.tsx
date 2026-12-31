"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatMoney, getObjectPositionForPath } from "@/lib/format";

interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  priceNgn: number;
  batchCode: string;
  batchTotal: number;
  stockCount: number;
  primaryImage: string;
  waitlistCount: number;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [edits, setEdits] = useState<
    Record<string, { priceNgn: number; batchCode: string; stockCount: number }>
  >({});
  const [notice, setNotice] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  // New piece state
  const [newName, setNewName] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCategory, setNewCategory] = useState<"Womenswear" | "Co-ed" | "Occasion" | "Resort">("Womenswear");
  const [newPrice, setNewPrice] = useState("240000");
  const [newBatch, setNewBatch] = useState("Batch 02");
  const [newTotal, setNewTotal] = useState("15");
  const [newStock, setNewStock] = useState("15");

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const json = (await res.json()) as { products?: AdminProduct[]; isDemo?: boolean };
    const list = json.products || [];
    setProducts(list);
    setIsDemo(Boolean(json.isDemo));
    const map: Record<string, { priceNgn: number; batchCode: string; stockCount: number }> = {};
    list.forEach((p) => {
      map[p.id] = { priceNgn: p.priceNgn, batchCode: p.batchCode, stockCount: p.stockCount };
    });
    setEdits(map);
  }, [router]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSave = async (id: string, overrideStock?: number) => {
    setNotice(null);
    const current = edits[id];
    if (!current) return;
    const payload = {
      priceNgn: Number(current.priceNgn),
      batchCode: current.batchCode,
      stockCount: overrideStock !== undefined ? overrideStock : Number(current.stockCount),
    };

    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { product?: AdminProduct; notice?: string };
    if (res.ok && json.product) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...payload } : p))
      );
      setEdits((prev) => ({ ...prev, [id]: payload }));
      setNotice(json.notice || `Updated ${json.product.name} — storefront synced.`);
    }
  };

  const handleCreatePiece = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        subtitle: newSubtitle,
        category: newCategory,
        description: "Limited-batch Nigerian luxury silhouette cut in our Victoria Island atelier.",
        craftStory: "Hand-finished in Lagos in numbered small runs.",
        fabricNotes: "100% natural luxury heritage fabric.",
        careGuide: "Specialist dry clean only.",
        priceNgn: Number(newPrice),
        batchCode: newBatch,
        batchTotal: Number(newTotal),
        stockCount: Number(newStock),
        primaryImage: "/images/pieces/iyalode.jpg",
      }),
    });
    const json = (await res.json()) as { product?: AdminProduct; notice?: string };
    if (res.ok && json.product) {
      setProducts((prev) => [...prev, { ...json.product!, waitlistCount: 0 }]);
      setEdits((prev) => ({
        ...prev,
        [json.product!.id]: {
          priceNgn: json.product!.priceNgn,
          batchCode: json.product!.batchCode,
          stockCount: json.product!.stockCount,
        },
      }));
      setShowNewModal(false);
      setNewName("");
      setNewSubtitle("");
      setNotice(json.notice || `Created ${json.product.name} in Collection 01.`);
    }
  };

  return (
    <AdminShell
      isDemo={isDemo}
      title="Collection, Drops & Batch Manager"
      subtitle="Edit NGN pricing (auto-syncs GBP & USD), adjust batch counts, or toggle Sold Out / Waitlist mode"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5E554B] tabular-nums">
          {products.length} pieces active · Setting stock to 0 immediately activates Drop Waitlist mode on the storefront.
        </p>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-[#141210] px-4 text-xs font-medium tracking-[0.1em] uppercase text-[#F7F3EC] hover:bg-[#3D352E]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Heritage Piece
        </button>
      </div>

      {notice && (
        <div className="mt-4 border border-[#8C5A3C]/35 bg-[#8C5A3C]/10 px-4 py-2.5 text-xs text-[#8C5A3C]">
          {notice}
        </div>
      )}

      <div className="mt-4 overflow-x-auto border border-[#141210]/12 bg-white/70">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="border-b border-[#141210]/10 bg-[#EFE9DF] text-[#3D352E]">
            <tr>
              <th className="px-4 py-3 font-medium">Garment</th>
              <th className="px-4 py-3 font-medium">Price (NGN)</th>
              <th className="px-4 py-3 font-medium">Auto GBP / USD</th>
              <th className="px-4 py-3 font-medium">Batch</th>
              <th className="px-4 py-3 font-medium">Remaining / Total</th>
              <th className="px-4 py-3 font-medium">Storefront Mode</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141210]/8">
            {products.map((p) => {
              const draft = edits[p.id] ?? {
                priceNgn: p.priceNgn,
                batchCode: p.batchCode,
                stockCount: p.stockCount,
              };
              const soldOut = draft.stockCount <= 0;
              return (
                <tr key={p.id} className="hover:bg-[#EFE9DF]/35">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.primaryImage}
                        alt={p.name}
                        className="h-12 w-9 shrink-0 object-cover"
                        style={{ objectPosition: getObjectPositionForPath(p.primaryImage) }}
                      />
                      <div>
                        <p className="font-semibold text-[#141210]">{p.name}</p>
                        <p className="text-[11px] text-[#5E554B]">{p.subtitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      aria-label={`Price for ${p.name}`}
                      value={draft.priceNgn}
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, priceNgn: Number(e.target.value) },
                        }))
                      }
                      className="w-28 border border-[#141210]/18 bg-[#F7F3EC] px-2 py-1.5 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3 text-[#5E554B]">
                    {formatMoney(draft.priceNgn, "GBP")} / {formatMoney(draft.priceNgn, "USD")}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      aria-label={`Batch code for ${p.name}`}
                      value={draft.batchCode}
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, batchCode: e.target.value },
                        }))
                      }
                      className="w-24 border border-[#141210]/18 bg-[#F7F3EC] px-2 py-1.5 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={200}
                        aria-label={`Stock for ${p.name}`}
                        value={draft.stockCount}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, stockCount: Math.max(0, Number(e.target.value)) },
                          }))
                        }
                        className="w-16 border border-[#141210]/18 bg-[#F7F3EC] px-2 py-1.5 text-xs"
                      />
                      <span className="text-[#5E554B]">/ {p.batchTotal}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-medium ${
                        soldOut
                          ? "bg-[#9F2D20]/12 text-[#9F2D20]"
                          : "bg-[#141210]/8 text-[#141210]"
                      }`}
                    >
                      {soldOut ? `Waitlist (${p.waitlistCount})` : "Live Buy"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSave(p.id, soldOut ? 5 : 0)}
                        className="cursor-pointer border border-[#141210]/18 px-2.5 py-1.5 text-[11px] text-[#3D352E] hover:border-[#141210]"
                      >
                        {soldOut ? "Restock (5)" : "Mark Sold Out"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(p.id)}
                        className="inline-flex cursor-pointer items-center gap-1 bg-[#141210] px-3 py-1.5 text-[11px] font-medium text-[#F7F3EC] hover:bg-[#3D352E]"
                      >
                        <Save className="h-3 w-3" />
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Piece Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141210]/55 p-4">
          <div className="w-full max-w-md border border-[#141210]/15 bg-[#F7F3EC] p-6">
            <div className="flex items-center justify-between border-b border-[#141210]/10 pb-3">
              <h2 className="font-display text-2xl text-[#141210]">Add Collection Piece</h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="cursor-pointer p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePiece} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Piece Name</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Moremi"
                  className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-medium">Subtitle</label>
                <input
                  required
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="e.g. Sculpted Adire Silk Cape"
                  className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as typeof newCategory)}
                    className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-2.5 py-2 text-sm"
                  >
                    <option value="Womenswear">Womenswear</option>
                    <option value="Co-ed">Co-ed</option>
                    <option value="Occasion">Occasion</option>
                    <option value="Resort">Resort</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium">Price (NGN)</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium">Batch Code</label>
                  <input
                    value={newBatch}
                    onChange={(e) => setNewBatch(e.target.value)}
                    className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium">Batch Total</label>
                  <input
                    type="number"
                    value={newTotal}
                    onChange={(e) => setNewTotal(e.target.value)}
                    className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium">Initial Stock</label>
                  <input
                    type="number"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="mt-1 w-full border border-[#141210]/18 bg-white/80 px-2.5 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center bg-[#141210] text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC]"
              >
                Create Heritage Piece
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
