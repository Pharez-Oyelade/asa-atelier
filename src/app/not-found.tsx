import React from "react";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-32 text-center">
        <p className="text-xs tracking-[0.18em] uppercase text-[#8C5A3C]">Atelier Archive</p>
        <h1 className="mt-3 font-display text-5xl font-normal text-[#141210]">
          Piece Not Found
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5E554B]">
          The page or archival silhouette you requested is unavailable. Return to Collection 01 to
          explore our current Victoria Island editions.
        </p>
        <Link
          href="/collections"
          className="mt-8 inline-flex min-h-[48px] items-center bg-[#141210] px-8 text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E]"
        >
          Explore Collection 01
        </Link>
      </div>
    </StorefrontShell>
  );
}
