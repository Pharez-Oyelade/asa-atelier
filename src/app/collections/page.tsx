import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/server/db/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CollectionsClient } from "@/components/storefront/CollectionsClient";
import { ProductDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections — Collection 01: Heritage Draped",
  description:
    "Explore eight numbered Nigerian luxury ready-to-wear silhouettes crafted from Abeokuta Adire silk, Iseyin Aso-Oke, and organic linen.",
};

export default async function CollectionsPage() {
  const productsRaw = await prisma.product.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      collection: {
        select: { id: true, slug: true, name: true, subtitle: true, season: true },
      },
      _count: { select: { waitlistEntries: true } },
    },
  });

  const products: ProductDTO[] = productsRaw.map((p) => ({
    ...p,
    waitlistCount: p._count.waitlistEntries,
  }));

  return (
    <StorefrontShell>
      <CollectionsClient products={products} />
    </StorefrontShell>
  );
}
