import React from "react";
import { prisma } from "@/server/db/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { HomeClient } from "@/components/storefront/HomeClient";
import { LookbookSpreadDTO, ProductDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [productsRaw, spreadsRaw] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        collection: {
          select: { id: true, slug: true, name: true, subtitle: true, season: true },
        },
        _count: { select: { waitlistEntries: true } },
      },
    }),
    prisma.lookbookSpread.findMany({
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
    }),
  ]);

  const products: ProductDTO[] = productsRaw.map((p) => ({
    ...p,
    waitlistCount: p._count.waitlistEntries,
  }));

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
      <HomeClient products={products} spreads={spreads} />
    </StorefrontShell>
  );
}
