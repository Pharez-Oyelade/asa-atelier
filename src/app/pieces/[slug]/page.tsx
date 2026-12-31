import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { PieceDetailClient } from "@/components/storefront/PieceDetailClient";
import { ProductDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Piece Not Found" };
  return {
    title: `${product.name} — ${product.subtitle}`,
    description: product.description,
    openGraph: {
      images: [{ url: product.primaryImage, alt: product.name }],
    },
  };
}

export default async function PieceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const productRaw = await prisma.product.findUnique({
    where: { slug },
    include: {
      collection: {
        select: { id: true, slug: true, name: true, subtitle: true, season: true },
      },
      _count: { select: { waitlistEntries: true } },
    },
  });

  if (!productRaw) {
    notFound();
  }

  const relatedRaw = await prisma.product.findMany({
    where: { id: { not: productRaw.id } },
    take: 3,
    orderBy: { createdAt: "asc" },
  });

  const product: ProductDTO = {
    ...productRaw,
    waitlistCount: productRaw._count.waitlistEntries,
  };

  const related: ProductDTO[] = relatedRaw.map((p) => ({ ...p }));

  return (
    <StorefrontShell>
      <PieceDetailClient product={product} related={related} />
    </StorefrontShell>
  );
}
