"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Ruler } from "lucide-react";
import { ProductDTO } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";
import { getObjectPositionForPath } from "@/lib/format";

const CATEGORIES = ["All", "Womenswear", "Co-ed", "Occasion", "Resort"] as const;

export function CollectionsClient({ products }: { products: ProductDTO[] }) {
  const { formatPrice, openFitDrawer } = useStore();
  const [category, setCategory] = useState<string>("All");
  const [sort, setSort] = useState<"curated" | "price_asc" | "price_desc">("curated");

  const filtered = useMemo(() => {
    const base =
      category === "All" ? [...products] : products.filter((p) => p.category === category);
    if (sort === "price_asc") base.sort((a, b) => a.priceNgn - b.priceNgn);
    if (sort === "price_desc") base.sort((a, b) => b.priceNgn - a.priceNgn);
    return base;
  }, [products, category, sort]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-32">
      <div className="border-b border-[#141210]/12 pb-8">
        <p className="text-xs tracking-[0.16em] uppercase text-[#8C5A3C]">
          Collection 01 — Dry Season Archive
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-[#141210] sm:text-6xl">
          ÀṢÀ: Heritage Draped
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5E554B] sm:text-base">
          Numbered Nigerian ready-to-wear silhouettes crafted in Lagos. Filter by wardrobe
          category or open any piece for standard NG/UK/US sizing and complimentary bespoke
          tailoring.
        </p>

        {/* Controls Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[42px] cursor-pointer border px-4 text-xs tracking-[0.08em] uppercase transition-colors ${
                    active
                      ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                      : "border-[#141210]/15 bg-[#EFE9DF]/60 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="archive-sort" className="text-xs text-[#5E554B]">
              Order
            </label>
            <select
              id="archive-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as "curated" | "price_asc" | "price_desc")}
              className="min-h-[42px] cursor-pointer border border-[#141210]/18 bg-[#F7F3EC] px-3 text-xs text-[#141210]"
            >
              <option value="curated">Atelier Curated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Editorial Archive Grid */}
      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((piece) => {
          const isSoldOut = piece.stockCount === 0;
          return (
            <article key={piece.id} className="group flex flex-col">
              <Link
                href={`/pieces/${piece.slug}`}
                className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE9DF]"
              >
                <img
                  src={piece.primaryImage}
                  alt={`${piece.name} — ${piece.subtitle}`}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  style={{ objectPosition: getObjectPositionForPath(piece.primaryImage) }}
                />
                {isSoldOut && (
                  <div className="absolute bottom-4 left-4 bg-[#141210]/90 px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase text-[#F7F3EC]">
                    Edition Complete · Waitlist
                  </div>
                )}
              </Link>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#5E554B]">
                    {piece.category}
                  </p>
                  <Link
                    href={`/pieces/${piece.slug}`}
                    className="mt-0.5 block font-display text-2xl font-medium text-[#141210] group-hover:text-[#8C5A3C]"
                  >
                    {piece.name}
                  </Link>
                  <p className="text-xs text-[#5E554B]">{piece.subtitle}</p>
                  <p
                    className={`mt-1.5 text-xs tabular-nums ${
                      piece.stockCount <= 2 && piece.stockCount > 0
                        ? "font-medium text-[#9F2D20]"
                        : "text-[#8C5A3C]"
                    }`}
                  >
                    {isSoldOut
                      ? "Batch 01 Complete — Join Batch 02 Waitlist"
                      : `${piece.batchCode} — ${piece.stockCount} of ${piece.batchTotal} remaining`}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-medium tabular-nums text-[#141210]">
                    {formatPrice(piece.priceNgn)}
                  </p>
                  {isSoldOut ? (
                    <Link
                      href={`/pieces/${piece.slug}`}
                      className="mt-2 inline-block text-xs font-medium text-[#8C5A3C] underline underline-offset-4 hover:text-[#141210]"
                    >
                      Waitlist
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openFitDrawer(piece)}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs text-[#3D352E] underline underline-offset-4 hover:text-[#8C5A3C]"
                    >
                      <Ruler className="h-3 w-3" />
                      Fit &amp; Bag
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
