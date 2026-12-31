"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Ruler, X } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { useStore } from "@/components/providers/StoreProvider";
import { BespokeMeasurements } from "@/lib/types";

export function AtelierFitDrawer() {
  const { fitDrawerProduct, closeFitDrawer, addToBag, formatPrice } = useStore();
  const [mode, setMode] = useState<"standard" | "bespoke">("standard");
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [height, setHeight] = useState("");
  const [bustChest, setBustChest] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [hollowToHem, setHollowToHem] = useState("");
  const [fitNotes, setFitNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!fitDrawerProduct) return null;

  const isSoldOut = fitDrawerProduct.stockCount <= 0;

  const handleConfirm = () => {
    setError(null);
    if (isSoldOut) return;

    if (mode === "standard") {
      addToBag({
        product: fitDrawerProduct,
        size: selectedSize,
        quantity: 1,
        isBespoke: false,
        openDrawer: true,
      });
      closeFitDrawer();
      return;
    }

    if (!height.trim() || !bustChest.trim() || !waist.trim() || !hip.trim() || !hollowToHem.trim()) {
      setError("Please enter Height, Bust/Chest, Waist, Hip, and Hollow-to-Hem so our Lagos tailors can cut accurately.");
      return;
    }

    const measurements: BespokeMeasurements = {
      unit,
      height: height.trim(),
      bustChest: bustChest.trim(),
      waist: waist.trim(),
      hip: hip.trim(),
      hollowToHem: hollowToHem.trim(),
      fitNotes: fitNotes.trim() || undefined,
    };

    addToBag({
      product: fitDrawerProduct,
      size: "BESPOKE",
      quantity: 1,
      isBespoke: true,
      bespokeMeasurements: measurements,
      openDrawer: true,
    });
    closeFitDrawer();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeFitDrawer}
        className="fixed inset-0 z-50 bg-[#141210]/45"
        aria-hidden="true"
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={`Atelier Fit for ${fitDrawerProduct.name}`}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[520px] flex-col bg-[#F7F3EC] text-[#141210] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#141210]/10 px-6 py-5">
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-[#8C5A3C]">Atelier Fit Guide</p>
            <h2 className="font-display text-2xl font-medium">
              {fitDrawerProduct.name} — {formatPrice(fitDrawerProduct.priceNgn)}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeFitDrawer}
            aria-label="Close Atelier Fit Drawer"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center hover:text-[#8C5A3C]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 border-b border-[#141210]/10 bg-[#EFE9DF]">
          <button
            type="button"
            onClick={() => {
              setMode("standard");
              setError(null);
            }}
            className={`min-h-[48px] cursor-pointer text-xs font-medium tracking-[0.1em] uppercase transition-colors ${
              mode === "standard"
                ? "border-b-2 border-[#141210] bg-[#F7F3EC] text-[#141210]"
                : "text-[#5E554B] hover:text-[#141210]"
            }`}
          >
            Standard RTW (NG / UK / US)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("bespoke");
              setError(null);
            }}
            className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors ${
              mode === "bespoke"
                ? "border-b-2 border-[#8C5A3C] bg-[#F7F3EC] text-[#8C5A3C]"
                : "text-[#5E554B] hover:text-[#141210]"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            Custom Bespoke Fit
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {mode === "standard" ? (
            <div>
              <p className="text-sm leading-relaxed text-[#5E554B]">
                Select your ready-to-wear size below. Every silhouette is cut for an architectural,
                breathable Lagos drape.
              </p>

              {/* Size Picker */}
              <div className="mt-5 grid grid-cols-5 gap-2">
                {fitDrawerProduct.sizes
                  .filter((s) => s !== "BESPOKE")
                  .map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-h-[44px] cursor-pointer border text-sm font-medium transition-colors ${
                          active
                            ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                            : "border-[#141210]/15 bg-[#EFE9DF]/60 text-[#141210] hover:border-[#141210]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
              </div>

              {/* NG / UK / US Conversion Table */}
              <div className="mt-7 overflow-x-auto border border-[#141210]/12">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="border-b border-[#141210]/10 bg-[#EFE9DF] text-[#3D352E]">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">ÀSÀ</th>
                      <th className="px-3 py-2.5 font-medium">NG</th>
                      <th className="px-3 py-2.5 font-medium">UK</th>
                      <th className="px-3 py-2.5 font-medium">US</th>
                      <th className="px-3 py-2.5 font-medium">Bust/Chest (in)</th>
                      <th className="px-3 py-2.5 font-medium">Waist (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#141210]/8">
                    {BRAND_CONFIG.sizeConversionMatrix.map((row) => {
                      const active = row.rtw === selectedSize;
                      return (
                        <tr
                          key={row.rtw}
                          onClick={() => setSelectedSize(row.rtw)}
                          className={`cursor-pointer transition-colors ${
                            active ? "bg-[#8C5A3C]/12 font-medium text-[#141210]" : "hover:bg-[#EFE9DF]/50"
                          }`}
                        >
                          <td className="px-3 py-2.5">{row.rtw}</td>
                          <td className="px-3 py-2.5">{row.ng}</td>
                          <td className="px-3 py-2.5">{row.uk}</td>
                          <td className="px-3 py-2.5">{row.us}</td>
                          <td className="px-3 py-2.5">{row.bustIn}</td>
                          <td className="px-3 py-2.5">{row.waistIn}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#5E554B]">
                  Cut to your exact measurements at our Victoria Island studio at no extra tailoring fee.
                </p>
                <div className="ml-3 inline-flex shrink-0 border border-[#141210]/15 bg-[#EFE9DF] p-0.5">
                  {(["in", "cm"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`min-h-[32px] cursor-pointer px-2.5 text-xs font-medium uppercase ${
                        unit === u ? "bg-[#141210] text-[#F7F3EC]" : "text-[#5E554B]"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fit-height" className="block text-xs font-medium text-[#3D352E]">
                    Height ({unit === "in" ? `e.g. 5'8"` : "e.g. 173 cm"})
                  </label>
                  <input
                    id="fit-height"
                    type="text"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder={unit === "in" ? `5'8"` : "173"}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="fit-bust" className="block text-xs font-medium text-[#3D352E]">
                    Bust / Chest ({unit})
                  </label>
                  <input
                    id="fit-bust"
                    type="text"
                    value={bustChest}
                    onChange={(e) => setBustChest(e.target.value)}
                    placeholder={unit === "in" ? "36" : "91"}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="fit-waist" className="block text-xs font-medium text-[#3D352E]">
                    Natural Waist ({unit})
                  </label>
                  <input
                    id="fit-waist"
                    type="text"
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    placeholder={unit === "in" ? "28.5" : "72"}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="fit-hip" className="block text-xs font-medium text-[#3D352E]">
                    Full Hip ({unit})
                  </label>
                  <input
                    id="fit-hip"
                    type="text"
                    value={hip}
                    onChange={(e) => setHip(e.target.value)}
                    placeholder={unit === "in" ? "40" : "102"}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <label htmlFor="fit-hem" className="block text-xs font-medium text-[#3D352E]">
                    Hollow-to-Hem / Desired Length ({unit})
                  </label>
                  <input
                    id="fit-hem"
                    type="text"
                    value={hollowToHem}
                    onChange={(e) => setHollowToHem(e.target.value)}
                    placeholder={unit === "in" ? "58 (including heel height)" : "147"}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <label htmlFor="fit-notes" className="block text-xs font-medium text-[#3D352E]">
                    Tailor Notes (Optional)
                  </label>
                  <textarea
                    id="fit-notes"
                    rows={2}
                    value={fitNotes}
                    onChange={(e) => setFitNotes(e.target.value)}
                    placeholder="e.g. Prefer relaxed sleeve cuff, wearing 3-inch heels"
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/70 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {error && (
                <p className="mt-4 border border-[#9F2D20]/30 bg-[#9F2D20]/8 px-3.5 py-2.5 text-xs text-[#9F2D20]">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#141210]/12 bg-[#EFE9DF]/70 px-6 py-5">
          <button
            type="button"
            disabled={isSoldOut}
            onClick={handleConfirm}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            {isSoldOut
              ? "Edition Complete — Join Waitlist on Piece Page"
              : mode === "standard"
                ? `Add Size ${selectedSize} to Atelier Bag`
                : "Attach Bespoke Measurements & Add to Bag"}
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
