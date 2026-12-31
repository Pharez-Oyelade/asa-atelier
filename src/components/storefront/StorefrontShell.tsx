"use client";

import React from "react";
import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { BagDrawer } from "@/components/storefront/BagDrawer";
import { AtelierFitDrawer } from "@/components/storefront/AtelierFitDrawer";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EC] text-[#141210]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <BagDrawer />
      <AtelierFitDrawer />
    </div>
  );
}
