"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Ruler, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { getFreeShippingRemainingNgn, getObjectPositionForPath, getShippingZone } from "@/lib/format";

export function BagDrawer() {
  const {
    items,
    itemCount,
    subtotalNgn,
    discountNgn,
    hasSilhouetteBundle,
    shippingFeeNgn,
    totalNgn,
    shippingZone,
    formatPrice,
    updateQuantity,
    removeItem,
    isBagOpen,
    setBagOpen,
  } = useStore();

  const zone = getShippingZone(shippingZone);
  const freeRemaining = getFreeShippingRemainingNgn(
    Math.max(0, subtotalNgn - discountNgn),
    shippingZone
  );
  const freeProgress = Math.min(
    100,
    Math.round((Math.max(0, subtotalNgn - discountNgn) / zone.freeThresholdNgn) * 100)
  );

  return (
    <AnimatePresence>
      {isBagOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 z-50 bg-[#141210]/45"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Atelier Bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[460px] flex-col bg-[#F7F3EC] text-[#141210] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#141210]/10 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-medium tracking-[0.04em]">
                  Atelier Bag
                </h2>
                <p className="text-xs text-[#5E554B] tabular-nums">
                  {itemCount} {itemCount === 1 ? "piece" : "pieces"} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close Atelier Bag"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-[#141210] transition-colors hover:text-[#8C5A3C]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Complimentary Dispatch Progress */}
            {items.length > 0 && (
              <div className="border-b border-[#141210]/10 bg-[#EFE9DF] px-6 py-3.5">
                <p className="text-xs text-[#3D352E]">
                  {freeRemaining === 0 ? (
                    <>
                      Complimentary <span className="font-medium">{zone.shortLabel}</span> unlocked ({zone.etaDays}).
                    </>
                  ) : (
                    <>
                      Add <span className="font-medium tabular-nums">{formatPrice(freeRemaining)}</span> for complimentary{" "}
                      {zone.shortLabel}.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1 w-full bg-[#141210]/10">
                  <div
                    className="h-full bg-[#8C5A3C] transition-all duration-300"
                    style={{ width: `${freeProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Bag Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-2xl text-[#141210]">Your bag is empty</p>
                  <p className="mt-2 max-w-xs text-sm text-[#5E554B]">
                    Explore Collection 01 silhouettes or compose a full look from the editorial spreads.
                  </p>
                  <Link
                    href="/collections"
                    onClick={() => setBagOpen(false)}
                    className="mt-6 inline-flex min-h-[46px] items-center justify-center bg-[#141210] px-7 text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E]"
                  >
                    Explore Collection 01
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#141210]/10">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                      <Link
                        href={`/pieces/${item.slug}`}
                        onClick={() => setBagOpen(false)}
                        className="relative h-28 w-21 shrink-0 overflow-hidden bg-[#EFE9DF]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: getObjectPositionForPath(item.image) }}
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                href={`/pieces/${item.slug}`}
                                onClick={() => setBagOpen(false)}
                                className="font-display text-xl font-medium text-[#141210] hover:text-[#8C5A3C]"
                              >
                                {item.name}
                              </Link>
                              <p className="text-xs text-[#5E554B]">{item.subtitle}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="cursor-pointer p-1 text-[#5E554B] transition-colors hover:text-[#9F2D20]"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#3D352E]">
                            <span className="border border-[#141210]/15 bg-[#EFE9DF] px-2 py-0.5">
                              {item.isBespoke ? "Bespoke Atelier Tailoring" : `Size ${item.size}`}
                            </span>
                            {item.isBespoke && item.bespokeMeasurements && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#8C5A3C]">
                                <Ruler className="h-3 w-3" />
                                {item.bespokeMeasurements.bustChest}/{item.bespokeMeasurements.waist}/{item.bespokeMeasurements.hip}{" "}
                                {item.bespokeMeasurements.unit}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#141210]/15">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center hover:bg-[#EFE9DF]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center hover:bg-[#EFE9DF]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-medium tabular-nums text-[#141210]">
                            {formatPrice(item.priceNgn * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="border-t border-[#141210]/12 bg-[#EFE9DF]/70 px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#5E554B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#141210]">{formatPrice(subtotalNgn)}</span>
                  </div>
                  {hasSilhouetteBundle && discountNgn > 0 && (
                    <div className="flex justify-between text-[#8C5A3C]">
                      <span>Full Silhouette Savings (10%)</span>
                      <span className="tabular-nums">-{formatPrice(discountNgn)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5E554B]">
                    <span>{zone.shortLabel}</span>
                    <span className="tabular-nums text-[#141210]">
                      {shippingFeeNgn === 0 ? "Complimentary" : formatPrice(shippingFeeNgn)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#141210]/12 pt-3 text-base font-medium text-[#141210]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatPrice(totalNgn)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setBagOpen(false)}
                  className="mt-5 flex min-h-[48px] w-full items-center justify-center bg-[#141210] text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E]"
                >
                  Continue to Hybrid Checkout
                </Link>
                <p className="mt-2.5 text-center text-[11px] text-[#5E554B]">
                  Pay instantly via Paystack or complete with our WhatsApp Private Concierge
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
