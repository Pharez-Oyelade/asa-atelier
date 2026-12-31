"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Globe2, MessageCircle, Ruler, ShoppingBag } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { ProductDTO } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";
import { getObjectPositionForPath, getShippingZone } from "@/lib/format";
import { WaitlistForm } from "@/components/storefront/WaitlistForm";

export function PieceDetailClient({
  product,
  related,
}: {
  product: ProductDTO;
  related: ProductDTO[];
}) {
  const router = useRouter();
  const {
    formatPrice,
    addToBag,
    openFitDrawer,
    shippingZone,
    setShippingZone,
  } = useStore();

  const [activeImage, setActiveImage] = useState(product.primaryImage);
  const [selectedSize, setSelectedSize] = useState("M");
  const [openAccordion, setOpenAccordion] = useState<"craft" | "fabric" | "care">("craft");

  const isSoldOut = product.stockCount <= 0;
  const remainingPct = Math.round((product.stockCount / Math.max(1, product.batchTotal)) * 100);
  const zone = getShippingZone(shippingZone);

  const handleFastWhatsApp = () => {
    if (isSoldOut) return;
    addToBag({
      product,
      size: selectedSize,
      quantity: 1,
      openDrawer: false,
    });
    router.push("/checkout?channel=whatsapp");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#5E554B]">
        <Link href="/" className="hover:text-[#141210]">
          Maison
        </Link>
        <span>/</span>
        <Link href="/collections" className="hover:text-[#141210]">
          Collection 01
        </Link>
        <span>/</span>
        <span className="text-[#141210]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
        {/* Sticky Lookbook Gallery */}
        <div className="lg:sticky lg:top-24 lg:col-span-7">
          <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE9DF]">
            <img
              src={activeImage}
              alt={`${product.name} — ${product.subtitle}`}
              className="h-full w-full object-cover"
              style={{ objectPosition: getObjectPositionForPath(activeImage) }}
            />
          </div>

          {product.galleryImages.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {product.galleryImages.map((imgUrl, idx) => {
                const active = activeImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-[3/4] cursor-pointer overflow-hidden border transition-opacity ${
                      active ? "border-[#141210]" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: getObjectPositionForPath(imgUrl) }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Product Details & Conversion Controls */}
        <div className="lg:col-span-5">
          <p className="text-xs tracking-[0.14em] uppercase text-[#8C5A3C]">
            {product.category} · {product.batchCode}
          </p>
          <h1 className="mt-2 font-display text-4xl font-normal text-[#141210] sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-1 text-base text-[#5E554B]">{product.subtitle}</p>
          <p className="mt-4 text-2xl font-medium tabular-nums text-[#141210]">
            {formatPrice(product.priceNgn)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#3D352E]">{product.description}</p>

          {/* Atelier Batch Scarcity Bar */}
          <div className="mt-6 border border-[#141210]/12 bg-[#EFE9DF]/70 p-4">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-[#141210]">
                {isSoldOut
                  ? `${product.batchCode} — Edition Complete`
                  : `${product.batchCode} — ${product.stockCount} of ${product.batchTotal} pieces remaining`}
              </span>
              {!isSoldOut && product.stockCount <= 3 && (
                <span className="font-medium text-[#9F2D20]">Low Atelier Stock</span>
              )}
              {isSoldOut && (
                <span className="font-medium text-[#8C5A3C]">
                  {product.waitlistCount ?? 0} on Batch 02 Waitlist
                </span>
              )}
            </div>
            <div className="mt-2.5 h-1 w-full bg-[#141210]/10">
              <div
                className={`h-full transition-all ${
                  isSoldOut ? "bg-[#5E554B]/40" : product.stockCount <= 3 ? "bg-[#9F2D20]" : "bg-[#8C5A3C]"
                }`}
                style={{ width: `${isSoldOut ? 100 : Math.max(10, remainingPct)}%` }}
              />
            </div>
          </div>

          {/* Purchase OR Sold-Out Waitlist Flow */}
          {isSoldOut ? (
            <div className="mt-7 border border-[#8C5A3C]/30 bg-[#EFE9DF]/50 p-6">
              <h2 className="font-display text-2xl font-medium text-[#141210]">
                Join {product.name} — Batch 02 Restock Waitlist
              </h2>
              <p className="mt-1.5 mb-5 text-xs leading-relaxed text-[#5E554B]">
                Batch 01 is fully spoken for. Leave your details to receive a private WhatsApp or
                email dispatch 24 hours before our Abeokuta dye studio releases Batch 02.
              </p>
              <WaitlistForm
                productId={product.id}
                productSlug={product.slug}
                productName={product.name}
                compact
              />
            </div>
          ) : (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-[0.08em] uppercase text-[#3D352E]">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => openFitDrawer(product)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#8C5A3C] underline underline-offset-4 hover:text-[#141210]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  NG/UK/US Matrix &amp; Bespoke Fit
                </button>
              </div>

              <div className="mt-3 grid grid-cols-5 gap-2">
                {product.sizes
                  .filter((s) => s !== "BESPOKE")
                  .map((sz) => {
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-h-[46px] cursor-pointer border text-sm font-medium transition-colors ${
                          active
                            ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                            : "border-[#141210]/18 bg-[#F7F3EC] text-[#141210] hover:border-[#141210]"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
              </div>

              <button
                type="button"
                onClick={() => openFitDrawer(product)}
                className="mt-2.5 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-[#8C5A3C]/50 bg-[#EFE9DF]/45 text-xs font-medium text-[#8C5A3C] transition-colors hover:border-[#8C5A3C] hover:bg-[#EFE9DF]"
              >
                <Ruler className="h-3.5 w-3.5" />
                Order with Custom Bespoke Measurements (Complimentary)
              </button>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    addToBag({
                      product,
                      size: selectedSize,
                      quantity: 1,
                      openDrawer: true,
                    })
                  }
                  className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#141210] text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E]"
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                  Add to Atelier Bag — {formatPrice(product.priceNgn)}
                </button>

                <button
                  type="button"
                  onClick={handleFastWhatsApp}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 border border-[#141210] bg-transparent text-xs font-medium tracking-[0.12em] uppercase text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F7F3EC]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  Complete via WhatsApp Concierge
                </button>
              </div>
            </div>
          )}

          {/* Live Diaspora Delivery Estimator */}
          <div className="mt-8 border-t border-[#141210]/12 pt-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#3D352E]">
                <Globe2 className="h-4 w-4 text-[#8C5A3C]" strokeWidth={1.5} />
                Delivery Estimator
              </span>
              <select
                aria-label="Shipping zone"
                value={shippingZone}
                onChange={(e) => setShippingZone(e.target.value as typeof shippingZone)}
                className="cursor-pointer border border-[#141210]/15 bg-[#EFE9DF] px-2.5 py-1.5 text-xs text-[#141210]"
              >
                {BRAND_CONFIG.shippingZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.shortLabel}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#5E554B] tabular-nums">
              {zone.label} — estimated <span className="font-medium text-[#141210]">{zone.etaDays}</span> ·{" "}
              {product.priceNgn >= zone.freeThresholdNgn ? (
                <span className="font-medium text-[#8C5A3C]">Complimentary on this piece</span>
              ) : (
                <span>
                  {formatPrice(zone.feeNgn)} (complimentary over {formatPrice(zone.freeThresholdNgn)})
                </span>
              )}
            </p>
          </div>

          {/* Provenance, Fabric & Care Accordions */}
          <div className="mt-8 divide-y divide-[#141210]/10 border-y border-[#141210]/10">
            {[
              { id: "craft" as const, title: "Craftsmanship & Provenance", body: product.craftStory },
              { id: "fabric" as const, title: "Composition & Construction", body: product.fabricNotes },
              { id: "care" as const, title: "Atelier Garment Care", body: product.careGuide },
            ].map((sec) => {
              const open = openAccordion === sec.id;
              return (
                <div key={sec.id}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(sec.id)}
                    aria-expanded={open}
                    className="flex min-h-[50px] w-full cursor-pointer items-center justify-between text-left text-xs font-medium tracking-[0.1em] uppercase text-[#141210]"
                  >
                    {sec.title}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <p className="pb-5 text-sm leading-relaxed text-[#5E554B]">{sec.body}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-[#141210]/12 pt-14">
          <h2 className="font-display text-3xl font-normal text-[#141210]">
            Companion Silhouettes
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {related.map((item) => (
              <Link key={item.id} href={`/pieces/${item.slug}`} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-[#EFE9DF]">
                  <img
                    src={item.primaryImage}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    style={{ objectPosition: getObjectPositionForPath(item.primaryImage) }}
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <p className="font-display text-2xl text-[#141210] group-hover:text-[#8C5A3C]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5E554B]">{item.subtitle}</p>
                  </div>
                  <p className="text-sm font-medium tabular-nums text-[#141210]">
                    {formatPrice(item.priceNgn)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
