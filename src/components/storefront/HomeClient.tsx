"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Globe2, MessageCircle, Ruler, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { LookbookSpreadDTO, ProductDTO } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";
import { getObjectPositionForPath } from "@/lib/format";
import { LookbookSpreadInteractive } from "@/components/storefront/LookbookSpreadInteractive";
import { WaitlistForm } from "@/components/storefront/WaitlistForm";

interface Props {
  products: ProductDTO[];
  spreads: LookbookSpreadDTO[];
}

interface HeroPlate {
  id: string;
  slug: string;
  plateNumber: string;
  titleTop: string;
  titleItalic: string;
  craftNote: string;
  desktopImage: string;
  mobileImage: string;
  desktopPos: string;
  mobilePos: string;
  splitPortrait?: boolean;
}

const HERO_PLATES: HeroPlate[] = [
  {
    id: "iyalode-plate",
    slug: "iyalode",
    plateNumber: "01",
    titleTop: "Draped in",
    titleItalic: "Heritage.",
    craftNote:
      "Hand-resist Abeokuta indigo on fluid mulberry silk twill—cut in quiet volume for effortless movement from Lagos evenings to London salons.",
    desktopImage: "/images/hero-campaign.jpg",
    mobileImage: "/images/hero-mobile.jpg",
    desktopPos: "70% 18%",
    mobilePos: "50% 14%",
  },
  {
    id: "oba-plate",
    slug: "oba",
    plateNumber: "02",
    titleTop: "Sculpted",
    titleItalic: "In Lagos.",
    craftNote:
      "Heavyweight obsidian cotton-linen finished with fourteen hours of tonal hand embroidery—architectural tailoring rooted in Yoruba ceremonial form.",
    desktopImage: "/images/pieces/oba.jpg",
    mobileImage: "/images/pieces/oba.jpg",
    desktopPos: "50% 16%",
    mobilePos: "50% 14%",
    splitPortrait: true,
  },
  {
    id: "ewa-plate",
    slug: "ewa",
    plateNumber: "03",
    titleTop: "Liquid",
    titleItalic: "Bronze.",
    craftNote:
      "Micro-pleated burnished bronze cupro silk engineered to catch evening light in every fold—cut in a numbered atelier edition of ten.",
    desktopImage: "/images/pieces/ewa.jpg",
    mobileImage: "/images/pieces/ewa.jpg",
    desktopPos: "50% 16%",
    mobilePos: "50% 14%",
    splitPortrait: true,
  },
];

export function HomeClient({ products, spreads }: Props) {
  const { formatPrice, openFitDrawer, shippingZone, setShippingZone } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const [activePlateIdx, setActivePlateIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [fitPreviewTab, setFitPreviewTab] = useState<"matrix" | "bespoke">("matrix");

  useEffect(() => {
    if (prefersReducedMotion || heroPaused) return;
    const timer = setInterval(() => {
      setActivePlateIdx((prev) => (prev + 1) % HERO_PLATES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, heroPaused]);

  const activePlate = HERO_PLATES[activePlateIdx] ?? HERO_PLATES[0];
  const activeProduct = useMemo(
    () => products.find((p) => p.slug === activePlate.slug) ?? products[0],
    [products, activePlate.slug]
  );

  const leadPieces = products.slice(0, 2);
  const midPieces = products.slice(2, 5);
  const closingPieces = products.slice(5, 8);
  const soldOutPiece = products.find((p) => p.stockCount === 0);

  const spread1 = spreads[0];
  const spread2 = spreads[1];

  return (
    <div>
      {/* SECTION 1: Monumental Full-Bleed Architectural Runway Hero */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0E0C0A] text-[#F7F3EC]"
      >
        {/* Full-Bleed Crossfading Campaign Visual Layer */}
        <div className="pointer-events-none absolute inset-0">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={activePlate.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {activePlate.splitPortrait ? (
                /* Architectural Split Framing for 3:4 Portrait Plates on Wide Desktop */
                <div className="grid h-full w-full grid-cols-1 md:grid-cols-12">
                  <div className="relative hidden bg-[#120F0C] md:col-span-5 md:block">
                    <img
                      src="/images/atelier-craft.jpg"
                      alt="Lagos atelier textile texture"
                      className="h-full w-full object-cover opacity-28 mix-blend-luminosity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0E0C0A] via-[#0E0C0A]/75 to-[#0E0C0A]" />
                  </div>
                  <div className="relative h-full w-full md:col-span-7">
                    <img
                      src={activePlate.desktopImage}
                      alt={`${activeProduct?.name ?? "ÀSÀ"} campaign plate`}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: activePlate.desktopPos }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0E0C0A] via-[#0E0C0A]/20 to-transparent" />
                  </div>
                </div>
              ) : (
                <>
                  {/* Wide 16:9 Campaign Frame (Desktop) */}
                  <img
                    src={activePlate.desktopImage}
                    alt="ÀSÀ Collection 01 Heritage Draped campaign in sunlit Lagos sandstone gallery"
                    className="hidden h-full w-full object-cover md:block"
                    style={{ objectPosition: activePlate.desktopPos }}
                  />
                  {/* Vertical 3:4 Campaign Frame (Mobile) */}
                  <img
                    src={activePlate.mobileImage}
                    alt="ÀSÀ Collection 01 draped mulberry Adire silk boubou"
                    className="h-full w-full object-cover md:hidden"
                    style={{ objectPosition: activePlate.mobilePos }}
                  />
                </>
              )}

              {/* Sculpted Editorial Scrims: Dark Authority Left & Bottom, Luminous Model Showcase Right & Top-Center */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E0C0A]/78 via-[#0E0C0A]/32 via-50% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/90 via-[#0E0C0A]/24 via-42% to-[#0E0C0A]/25" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Main Hero Command Stage */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pb-8 pt-60 sm:px-8 md:pt-32 lg:px-12 lg:pb-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            {/* Monumental Display Title + Primary Action */}
            <div className="lg:col-span-8">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={`headline-${activePlate.id}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="font-display text-[clamp(3.35rem,9vw,8.4rem)] font-normal leading-[0.89] tracking-[-0.025em] text-[#F7F3EC]">
                    {activePlate.titleTop}
                    <br />
                    <span className="italic font-normal text-[#E2C29F]">
                      {activePlate.titleItalic}
                    </span>
                  </h1>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-[#F7F3EC]/84 sm:text-[15px]">
                    {activePlate.craftNote}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/collections"
                  className="inline-flex min-h-[52px] items-center gap-3 bg-[#F7F3EC] px-8 text-xs font-semibold tracking-[0.16em] uppercase text-[#141210] transition-colors hover:bg-[#E2C29F]"
                >
                  Explore Collection 01
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/lookbook"
                  className="inline-flex min-h-[52px] items-center border border-[#F7F3EC]/45 bg-[#0E0C0A]/35 px-7 text-xs font-medium tracking-[0.16em] uppercase text-[#F7F3EC] transition-colors hover:border-[#F7F3EC] hover:bg-[#F7F3EC] hover:text-[#141210]"
                >
                  Shop the Lookbook
                </Link>
              </div>
            </div>

            {/* Right-Anchored Sculptural Editorial Look Plate & Switcher */}
            <div className="lg:col-span-4">
              {activeProduct && (
                <div className="space-y-3">
                  <div className="border-l-2 border-[#E2C29F] bg-[#0E0C0A]/72 p-4 backdrop-blur-[2px] sm:p-5">
                    <div className="flex items-stretch gap-4">
                      {/* Editorial Piece Thumbnail */}
                      <Link
                        href={`/pieces/${activeProduct.slug}`}
                        className="group relative w-20 shrink-0 overflow-hidden bg-[#1A1612] sm:w-22"
                      >
                        <img
                          src={activeProduct.primaryImage}
                          alt={activeProduct.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          style={{ objectPosition: getObjectPositionForPath(activeProduct.primaryImage) }}
                        />
                      </Link>

                      {/* Editorial Piece Metadata & Actions (Zero Stock Count Clutter) */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#E2C29F] tabular-nums">
                              Plate {activePlate.plateNumber}
                            </span>
                            <span className="text-sm font-medium tabular-nums text-[#F7F3EC]">
                              {formatPrice(activeProduct.priceNgn)}
                            </span>
                          </div>
                          <Link
                            href={`/pieces/${activeProduct.slug}`}
                            className="mt-1 inline-flex items-center gap-1.5 font-display text-3xl font-normal leading-none text-[#F7F3EC] transition-colors hover:text-[#E2C29F]"
                          >
                            {activeProduct.name}
                            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                          </Link>
                          <p className="mt-1 truncate text-xs text-[#F7F3EC]/68">
                            {activeProduct.subtitle}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                          <Link
                            href={`/pieces/${activeProduct.slug}`}
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:text-[#E2C29F]"
                          >
                            Inspect Piece
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openFitDrawer(activeProduct)}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] tracking-[0.06em] text-[#E2C29F]/90 underline underline-offset-4 transition-colors hover:text-[#F7F3EC]"
                          >
                            <Ruler className="h-3 w-3" />
                            Bespoke Fit
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Minimal Editorial Plate Rail */}
                  <div
                    role="tablist"
                    aria-label="Campaign plates"
                    className="grid grid-cols-3 gap-2.5"
                  >
                    {HERO_PLATES.map((plate, idx) => {
                      const active = idx === activePlateIdx;
                      const prod = products.find((p) => p.slug === plate.slug);
                      return (
                        <button
                          key={plate.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActivePlateIdx(idx)}
                          className={`group flex min-h-[44px] cursor-pointer flex-col justify-end pb-1.5 text-left transition-colors ${
                            active ? "text-[#F7F3EC]" : "text-[#F7F3EC]/50 hover:text-[#F7F3EC]/85"
                          }`}
                        >
                          <span className="truncate text-[11px] font-medium tracking-[0.08em] uppercase tabular-nums">
                            {plate.plateNumber} · {prod?.name ?? plate.slug}
                          </span>
                          <span className="mt-2 block h-[1.5px] w-full bg-[#F7F3EC]/20">
                            <span
                              className={`block h-full transition-all duration-300 ${
                                active ? "w-full bg-[#E2C29F]" : "w-0 group-hover:w-1/3 group-hover:bg-[#F7F3EC]/45"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Seamless Runway Marquee Strip */}
        <div
          aria-label="Atelier highlights"
          className="atelier-marquee relative z-10 overflow-hidden bg-[#0E0C0A]/92 py-3.5"
        >
          <div className="atelier-marquee-track text-[11px] tracking-[0.22em] uppercase text-[#F7F3EC]/75">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-center gap-10 pr-10"
              >
                <span>Collection 01 — ÀṢÀ: Heritage Draped</span>
                <span className="text-[#E2C29F]">·</span>
                <span>Numbered Batches · 10–20 Pieces</span>
                <span className="text-[#E2C29F]">·</span>
                <span>Abeokuta Hand-Resist Adire Silk &amp; Iseyin Aso-Oke</span>
                <span className="text-[#E2C29F]">·</span>
                <span>Complimentary Victoria Island Bespoke Tailoring</span>
                <span className="text-[#E2C29F]">·</span>
                <span className="text-[#E2C29F]">₦ NGN · £ GBP · $ USD · DHL Express Worldwide</span>
                <span className="text-[#E2C29F]">·</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: Atelier Manifesto & Textile Provenance Split */}
      <section id="heritage" className="border-b border-[#141210]/12 bg-[#F7F3EC] py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:px-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#141210] sm:text-5xl lg:text-[56px]">
              Every yard carries the hand of Kemta dye pits and Iseyin looms.
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-[#5E554B] sm:text-base">
              We release each silhouette in numbered editions of ten to twenty pieces. Fabrics are
              commissioned directly from master artisans across Southwest Nigeria before being
              hand-finished in our Victoria Island atelier—available in standard ready-to-wear
              sizing or tailored to your exact measurements.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[#141210]/14 pt-6 tabular-nums">
              <div>
                <p className="font-display text-4xl text-[#141210]">8</p>
                <p className="mt-1 text-xs text-[#5E554B]">Debut Silhouettes</p>
              </div>
              <div>
                <p className="font-display text-4xl text-[#141210]">10–20</p>
                <p className="mt-1 text-xs text-[#5E554B]">Pieces Per Batch</p>
              </div>
              <div>
                <p className="font-display text-4xl text-[#141210]">4–6d</p>
                <p className="mt-1 text-xs text-[#5E554B]">UK &amp; US DHL</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF]">
              <img
                src="/images/atelier-craft.jpg"
                alt="Abeokuta hand-resist indigo Adire silk beside hand-loomed Iseyin Aso-Oke and bronze tailor shears"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Asymmetric Curated Capsule Showcase (Staggered Magazine Pacing) */}
      <section className="border-b border-[#141210]/12 bg-[#F7F3EC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[#141210]/14 pb-8 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-4xl font-normal tracking-[-0.015em] text-[#141210] sm:text-5xl lg:text-6xl">
                Collection 01 — The Eight Pieces
              </h2>
              <p className="mt-2 max-w-lg text-sm text-[#5E554B]">
                Live atelier batch availability with instant NGN, GBP, and USD conversion.
              </p>
            </div>
            <Link
              href="/collections"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#141210] underline underline-offset-8 hover:text-[#8C5A3C]"
            >
              Filter Full Archive
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Row 1: Two Dominant Anchor Silhouettes (Asymmetric 7 / 5 split) */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {leadPieces.map((piece, idx) => (
              <article
                key={piece.id}
                className={`group flex flex-col ${
                  idx === 0 ? "lg:col-span-7" : "lg:col-span-5 lg:mt-14"
                }`}
              >
                <Link
                  href={`/pieces/${piece.slug}`}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE9DF]"
                >
                  <img
                    src={piece.primaryImage}
                    alt={`${piece.name} — ${piece.subtitle}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    style={{ objectPosition: getObjectPositionForPath(piece.primaryImage) }}
                  />
                </Link>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/pieces/${piece.slug}`}
                      className="font-display text-3xl font-medium text-[#141210] group-hover:text-[#8C5A3C]"
                    >
                      {piece.name}
                    </Link>
                    <p className="text-xs text-[#5E554B]">{piece.subtitle}</p>
                    <p className="mt-1.5 text-xs text-[#8C5A3C] tabular-nums">
                      {piece.stockCount > 0
                        ? `${piece.batchCode} — ${piece.stockCount} of ${piece.batchTotal} remaining`
                        : "Edition Complete — Join Waitlist"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium tabular-nums text-[#141210]">
                      {formatPrice(piece.priceNgn)}
                    </p>
                    <button
                      type="button"
                      onClick={() => openFitDrawer(piece)}
                      className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-1 px-1 text-xs text-[#3D352E] underline underline-offset-4 hover:text-[#8C5A3C]"
                    >
                      <Ruler className="h-3 w-3" />
                      Quick Fit
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Row 2: Three Sculpted Mid-Scroll Pieces */}
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            {midPieces.map((piece) => (
              <article key={piece.id} className="group flex flex-col">
                <Link
                  href={`/pieces/${piece.slug}`}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE9DF]"
                >
                  <img
                    src={piece.primaryImage}
                    alt={`${piece.name} — ${piece.subtitle}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    style={{ objectPosition: getObjectPositionForPath(piece.primaryImage) }}
                  />
                </Link>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/pieces/${piece.slug}`}
                      className="font-display text-2xl font-medium text-[#141210] group-hover:text-[#8C5A3C]"
                    >
                      {piece.name}
                    </Link>
                    <p className="text-xs text-[#5E554B]">{piece.subtitle}</p>
                    <p
                      className={`mt-1.5 text-xs tabular-nums ${
                        piece.stockCount <= 2 ? "font-medium text-[#9F2D20]" : "text-[#8C5A3C]"
                      }`}
                    >
                      {piece.stockCount === 0
                        ? "Edition Complete — Waitlist Open"
                        : `${piece.batchCode} — ${piece.stockCount} of ${piece.batchTotal} left`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium tabular-nums text-[#141210]">
                      {formatPrice(piece.priceNgn)}
                    </p>
                    <button
                      type="button"
                      onClick={() => openFitDrawer(piece)}
                      className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-1 px-1 text-xs text-[#3D352E] underline underline-offset-4 hover:text-[#8C5A3C]"
                    >
                      Quick Fit
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Row 3: Closing Trio (including Sold-Out Òṣùpá Waitlist Spotlight) */}
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            {closingPieces.map((piece) => {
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
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                        isSoldOut ? "opacity-92" : ""
                      }`}
                      style={{ objectPosition: getObjectPositionForPath(piece.primaryImage) }}
                    />
                    {isSoldOut && (
                      <div className="absolute bottom-4 left-4 bg-[#141210]/92 px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase text-[#F7F3EC]">
                        Edition Complete · Waitlist Open
                      </div>
                    )}
                  </Link>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/pieces/${piece.slug}`}
                        className="font-display text-2xl font-medium text-[#141210] group-hover:text-[#8C5A3C]"
                      >
                        {piece.name}
                      </Link>
                      <p className="text-xs text-[#5E554B]">{piece.subtitle}</p>
                      <p className="mt-1.5 text-xs text-[#8C5A3C] tabular-nums">
                        {isSoldOut
                          ? "Batch 01 Sold Out · Batch 02 Waitlist"
                          : `${piece.batchCode} — ${piece.stockCount} of ${piece.batchTotal} left`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums text-[#141210]">
                        {formatPrice(piece.priceNgn)}
                      </p>
                      {isSoldOut ? (
                        <Link
                          href={`/pieces/${piece.slug}`}
                          className="mt-1 inline-flex min-h-[44px] items-center text-xs font-medium text-[#8C5A3C] underline underline-offset-4 hover:text-[#141210]"
                        >
                          Join Waitlist
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openFitDrawer(piece)}
                          className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-1 px-1 text-xs text-[#3D352E] underline underline-offset-4 hover:text-[#8C5A3C]"
                        >
                          Quick Fit
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: Interactive "Shop the Look" Editorial Spread #1 (Heritage Evening) */}
      {spread1 && (
        <section className="border-b border-[#141210]/12 bg-[#EFE9DF]/60 py-20 lg:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 max-w-2xl">
              <h2 className="font-display text-4xl font-normal text-[#141210] sm:text-5xl">
                {spread1.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5E554B] sm:text-base">
                {spread1.caption}
              </p>
            </div>
            <LookbookSpreadInteractive spread={spread1} />
          </div>
        </section>
      )}

      {/* SECTION 5: The Bespoke Atelier Fit Showcase */}
      <section id="atelier-fit" className="border-b border-[#141210]/12 bg-[#F7F3EC] py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-start lg:px-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl font-normal leading-[1.1] text-[#141210] sm:text-5xl">
              Ready-to-wear clarity, or cut to your exact measurements.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#5E554B] sm:text-base">
              Switch effortlessly between our Nigerian, UK, and US size conversion matrix or attach
              custom tailoring measurements directly to your order—received straight on our Lagos
              cutting table with zero back-and-forth messaging.
            </p>

            <div className="mt-7 inline-flex border border-[#141210]/15 bg-[#EFE9DF] p-1">
              <button
                type="button"
                onClick={() => setFitPreviewTab("matrix")}
                className={`min-h-[42px] cursor-pointer px-4 text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
                  fitPreviewTab === "matrix"
                    ? "bg-[#141210] text-[#F7F3EC]"
                    : "text-[#5E554B] hover:text-[#141210]"
                }`}
              >
                NG / UK / US Matrix
              </button>
              <button
                type="button"
                onClick={() => setFitPreviewTab("bespoke")}
                className={`min-h-[42px] cursor-pointer px-4 text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
                  fitPreviewTab === "bespoke"
                    ? "bg-[#141210] text-[#F7F3EC]"
                    : "text-[#5E554B] hover:text-[#141210]"
                }`}
              >
                Bespoke Spec Capture
              </button>
            </div>

            {products[0] && (
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => openFitDrawer(products[0])}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 border border-[#141210] px-6 text-xs font-medium tracking-[0.12em] uppercase text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F7F3EC]"
                >
                  <Ruler className="h-4 w-4" strokeWidth={1.5} />
                  Open Interactive Atelier Fit Drawer
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {fitPreviewTab === "matrix" ? (
              <div className="overflow-x-auto border border-[#141210]/12 bg-[#EFE9DF]/65">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead className="border-b border-[#141210]/12 bg-[#EFE9DF] text-xs tracking-[0.08em] uppercase text-[#3D352E]">
                    <tr>
                      <th className="px-5 py-4 font-medium">ÀSÀ</th>
                      <th className="px-5 py-4 font-medium">NG</th>
                      <th className="px-5 py-4 font-medium">UK</th>
                      <th className="px-5 py-4 font-medium">US</th>
                      <th className="px-5 py-4 font-medium">Bust / Chest (in)</th>
                      <th className="px-5 py-4 font-medium">Waist (in)</th>
                      <th className="px-5 py-4 font-medium">Hip (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#141210]/10">
                    {BRAND_CONFIG.sizeConversionMatrix.map((row) => (
                      <tr key={row.rtw} className="hover:bg-[#F7F3EC]/70">
                        <td className="px-5 py-3.5 font-medium text-[#141210]">{row.rtw}</td>
                        <td className="px-5 py-3.5 text-[#3D352E]">{row.ng}</td>
                        <td className="px-5 py-3.5 text-[#3D352E]">{row.uk}</td>
                        <td className="px-5 py-3.5 text-[#3D352E]">{row.us}</td>
                        <td className="px-5 py-3.5 text-[#5E554B]">{row.bustIn}</td>
                        <td className="px-5 py-3.5 text-[#5E554B]">{row.waistIn}</td>
                        <td className="px-5 py-3.5 text-[#5E554B]">{row.hipIn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-7">
                <p className="font-display text-2xl text-[#141210]">
                  Complimentary Victoria Island Custom Cut
                </p>
                <p className="mt-2 text-sm text-[#5E554B]">
                  Choose inches or centimeters on any piece. Measurements stay linked to your line
                  item across Paystack receipts and WhatsApp Private Concierge orders.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  {[
                    { label: "Height", sample: `5'9" / 175 cm` },
                    { label: "Bust / Chest", sample: "36 in / 91 cm" },
                    { label: "Natural Waist", sample: "28.5 in / 72 cm" },
                    { label: "Full Hip", sample: "40 in / 102 cm" },
                    { label: "Hollow-to-Hem", sample: "59 in (with heels)" },
                    { label: "Tailoring Lead", sample: "3–5 Studio Days" },
                  ].map((item) => (
                    <div key={item.label} className="border border-[#141210]/10 bg-[#F7F3EC] p-4">
                      <p className="text-[11px] tracking-[0.08em] uppercase text-[#8C5A3C]">
                        {item.label}
                      </p>
                      <p className="mt-1.5 font-medium tabular-nums text-[#141210]">
                        {item.sample}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 6: Interactive "Shop the Look" Editorial Spread #2 (Lagos Atelier Co-ed) */}
      {spread2 && (
        <section className="border-b border-[#141210]/12 bg-[#EFE9DF]/60 py-20 lg:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 max-w-2xl">
              <h2 className="font-display text-4xl font-normal text-[#141210] sm:text-5xl">
                {spread2.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5E554B] sm:text-base">
                {spread2.caption}
              </p>
            </div>
            <LookbookSpreadInteractive spread={spread2} reverseLayout />
          </div>
        </section>
      )}

      {/* SECTION 7: Diaspora Delivery & Hybrid Checkout Assurance */}
      <section className="border-b border-[#141210]/12 bg-[#F7F3EC] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-normal text-[#141210] sm:text-5xl">
              From Victoria Island to Ikoyi, London, and Atlanta—without friction.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_CONFIG.shippingZones.map((zone) => {
              const active = shippingZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setShippingZone(zone.id)}
                  className={`cursor-pointer border p-5 text-left transition-colors ${
                    active
                      ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                      : "border-[#141210]/12 bg-[#EFE9DF]/60 text-[#141210] hover:border-[#141210]/40"
                  }`}
                >
                  <p className={`text-xs ${active ? "text-[#E2C29F]" : "text-[#8C5A3C]"}`}>
                    {zone.etaDays}
                  </p>
                  <p className="mt-1.5 font-display text-2xl">{zone.shortLabel}</p>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      active ? "text-[#F7F3EC]/75" : "text-[#5E554B]"
                    }`}
                  >
                    {zone.region}
                  </p>
                  <p className="mt-4 text-xs font-medium tabular-nums">
                    {formatPrice(zone.feeNgn)} · Free over {formatPrice(zone.freeThresholdNgn)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#141210]/10 pt-10 md:grid-cols-3">
            <div className="flex gap-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#8C5A3C]" strokeWidth={1.5} />
              <div>
                <h3 className="font-display text-2xl text-[#141210]">Instant Paystack Checkout</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E554B]">
                  Settle seamlessly with Nigerian &amp; international cards, instant bank transfer,
                  or USSD with immediate order confirmation.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8C5A3C]" strokeWidth={1.5} />
              <div>
                <h3 className="font-display text-2xl text-[#141210]">WhatsApp Private Concierge</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E554B]">
                  Prefer speaking directly with our studio? Your full bag, measurements, and
                  currency total arrive pre-formatted in one tap.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#8C5A3C]" strokeWidth={1.5} />
              <div>
                <h3 className="font-display text-2xl text-[#141210]">Tracked DHL Diaspora Express</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E554B]">
                  Transparent landed pricing in ₦, £, and $ with door-to-door express dispatch to
                  the United Kingdom, Europe, US, and Canada.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: Private Atelier Dispatch & Batch 02 Drop Waitlist */}
      <section className="bg-[#141210] py-20 text-[#F7F3EC] lg:py-28">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:px-12">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.16em] uppercase text-[#E2C29F]">
              Private Atelier Dispatch
            </p>
            <h2 className="mt-3 font-display text-4xl font-normal leading-[1.08] sm:text-5xl">
              Reserve early access to Batch 02 &amp; the Òṣùpá restock.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F7F3EC]/75 sm:text-base">
              Our indigo evening silk and small-batch Aso-Oke pieces are cut strictly to demand.
              Join the private dispatch list for a 24-hour preview window before public release.
            </p>
          </div>
          <div className="lg:col-span-6">
            <WaitlistForm
              productId={soldOutPiece?.id}
              productSlug={soldOutPiece?.slug}
              dark
            />
          </div>
        </div>
      </section>
    </div>
  );
}
