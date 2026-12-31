import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/server/db/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { LookbookSpreadInteractive } from "@/components/storefront/LookbookSpreadInteractive";
import { LookbookSpreadDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial Lookbook — Shop the Look",
  description:
    "Interactive Lagos editorial spreads featuring Collection 01 silhouettes. Inspect individual pieces or add the full look with 10% Atelier savings.",
};

export default async function LookbookPage() {
  const spreadsRaw = await prisma.lookbookSpread.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      hotspots: {
        orderBy: { xPercent: "asc" },
        include: {
          product: {
            include: {
              collection: {
                select: { id: true, slug: true, name: true, subtitle: true, season: true },
              },
            },
          },
        },
      },
    },
  });

  const spreads: LookbookSpreadDTO[] = spreadsRaw.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    caption: s.caption,
    imageUrl: s.imageUrl,
    bundleSavePct: s.bundleSavePct,
    hotspots: s.hotspots.map((h) => ({
      id: h.id,
      xPercent: h.xPercent,
      yPercent: h.yPercent,
      label: h.label,
      product: h.product,
    })),
  }));

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-32">
        <div className="max-w-2xl border-b border-[#141210]/12 pb-10">
          <p className="text-xs tracking-[0.16em] uppercase text-[#8C5A3C]">
            Interactive Magazine Lookbook
          </p>
          <h1 className="mt-2 font-display text-4xl font-normal text-[#141210] sm:text-6xl">
            Shop the Silhouette
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#5E554B] sm:text-base">
            Shot in golden-hour sandstone light in Victoria Island. Tap any hotspot marker on a
            spread to inspect sizing and fabric provenance, or bundle the entire silhouette for 10%
            Atelier savings.
          </p>
        </div>

        <div className="mt-14 space-y-24">
          {spreads.map((spread, idx) => (
            <section key={spread.id}>
              <div className="mb-8 max-w-2xl">
                <h2 className="font-display text-3xl font-normal text-[#141210] sm:text-4xl">
                  {spread.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5E554B]">{spread.caption}</p>
              </div>
              <LookbookSpreadInteractive spread={spread} reverseLayout={idx % 2 === 1} />
            </section>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
