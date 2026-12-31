"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Ruler, ShoppingBag } from "lucide-react";
import { LookbookSpreadDTO } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";
import { getObjectPositionForPath } from "@/lib/format";

interface Props {
  spread: LookbookSpreadDTO;
  reverseLayout?: boolean;
}

export function LookbookSpreadInteractive({ spread, reverseLayout = false }: Props) {
  const { formatPrice, addToBag, addFullSilhouetteBundle, openFitDrawer } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");

  const activeHotspot = spread.hotspots[activeIndex] ?? spread.hotspots[0];
  const bundleProducts = spread.hotspots.map((h) => h.product);
  const availableBundleProducts = bundleProducts.filter((p) => p.stockCount > 0);
  const fullPriceNgn = availableBundleProducts.reduce((sum, p) => sum + p.priceNgn, 0);
  const discountedNgn = Math.round(fullPriceNgn * (1 - spread.bundleSavePct / 100));

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Interactive Editorial Canvas */}
      <div className={`lg:col-span-8 ${reverseLayout ? "lg:order-2" : ""}`}>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFE9DF]">
          <img
            src={spread.imageUrl}
            alt={spread.title}
            className="h-full w-full object-cover"
            style={{ objectPosition: getObjectPositionForPath(spread.imageUrl) }}
          />

          {/* Interactive Hotspot Markers */}
          {spread.hotspots.map((spot, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect ${spot.product.name} — ${spot.product.subtitle}`}
                aria-pressed={isActive}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-3"
              >
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <span
                    className={`hotspot-ring absolute inset-0 rounded-full border ${
                      isActive ? "border-[#F7F3EC] bg-[#8C5A3C]/45" : "border-[#F7F3EC]/85 bg-[#141210]/30"
                    }`}
                  />
                  <span
                    className={`relative h-3 w-3 rounded-full border border-[#F7F3EC] transition-transform duration-200 group-hover:scale-125 ${
                      isActive ? "scale-125 bg-[#8C5A3C]" : "bg-[#141210]"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Piece Selector Strip (accessible & fast on touch phones) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#141210]/10 pb-4">
          <div className="flex flex-wrap gap-2">
            {spread.hotspots.map((spot, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[40px] cursor-pointer border px-3.5 text-xs tracking-[0.06em] transition-colors ${
                    isActive
                      ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                      : "border-[#141210]/15 bg-[#EFE9DF]/70 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  {spot.product.name}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-[#5E554B]">
            Select any marker to inspect garment &amp; fit
          </span>
        </div>
      </div>

      {/* Anchored Garment Inspector + Full Silhouette Bundle */}
      <div
        className={`flex flex-col justify-between border border-[#141210]/12 bg-[#EFE9DF]/75 p-6 lg:col-span-4 ${
          reverseLayout ? "lg:order-1" : ""
        }`}
      >
        {activeHotspot && (
          <div>
            <div className="flex items-start gap-4">
              <Link
                href={`/pieces/${activeHotspot.product.slug}`}
                className="h-28 w-21 shrink-0 overflow-hidden bg-[#E5DDD1]"
              >
                <img
                  src={activeHotspot.product.primaryImage}
                  alt={activeHotspot.product.name}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  style={{ objectPosition: getObjectPositionForPath(activeHotspot.product.primaryImage) }}
                />
              </Link>
              <div className="flex-1">
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#8C5A3C]">
                  {activeHotspot.product.batchCode} ·{" "}
                  {activeHotspot.product.stockCount > 0
                    ? `${activeHotspot.product.stockCount} of ${activeHotspot.product.batchTotal} left`
                    : "Edition Complete"}
                </p>
                <Link
                  href={`/pieces/${activeHotspot.product.slug}`}
                  className="mt-1 inline-flex items-center gap-1 font-display text-2xl font-medium text-[#141210] hover:text-[#8C5A3C]"
                >
                  {activeHotspot.product.name}
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <p className="text-xs text-[#5E554B]">{activeHotspot.product.subtitle}</p>
                <p className="mt-2 text-base font-medium tabular-nums text-[#141210]">
                  {formatPrice(activeHotspot.product.priceNgn)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#3D352E]">
              {activeHotspot.product.description}
            </p>

            {/* Quick Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#5E554B]">
                <span>Select Size</span>
                <button
                  type="button"
                  onClick={() => openFitDrawer(activeHotspot.product)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[#8C5A3C] underline underline-offset-4 hover:text-[#141210]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Bespoke / Size Matrix
                </button>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {["XS", "S", "M", "L", "XL"].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-h-[40px] cursor-pointer border text-xs font-medium transition-colors ${
                      selectedSize === sz
                        ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                        : "border-[#141210]/15 bg-[#F7F3EC] text-[#141210] hover:border-[#141210]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={activeHotspot.product.stockCount <= 0}
              onClick={() =>
                addToBag({
                  product: activeHotspot.product,
                  size: selectedSize,
                  quantity: 1,
                  bundleSpreadSlug: spread.slug,
                  openDrawer: true,
                })
              }
              className="mt-4 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
              {activeHotspot.product.stockCount > 0
                ? `Add ${activeHotspot.product.name} (${selectedSize})`
                : "Sold Out — View Waitlist"}
            </button>
          </div>
        )}

        {/* Complete-the-Silhouette Bundle CTA */}
        <div className="mt-6 border-t border-[#141210]/12 pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#8C5A3C]">
                Shop Full Silhouette · Save {spread.bundleSavePct}%
              </p>
              <p className="mt-0.5 text-xs text-[#5E554B]">
                All {availableBundleProducts.length} pieces in this spread
              </p>
            </div>
            <div className="text-right tabular-nums">
              <span className="block text-xs text-[#5E554B] line-through">
                {formatPrice(fullPriceNgn)}
              </span>
              <span className="text-base font-semibold text-[#141210]">
                {formatPrice(discountedNgn)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              addFullSilhouetteBundle({
                spreadSlug: spread.slug,
                products: availableBundleProducts,
                defaultSize: selectedSize,
              })
            }
            className="mt-3.5 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 border border-[#141210] bg-transparent text-xs font-medium tracking-[0.12em] uppercase text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F7F3EC]"
          >
            <Check className="h-4 w-4" strokeWidth={1.5} />
            Add Full Silhouette to Bag
          </button>
        </div>
      </div>
    </div>
  );
}
