import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";

export const metadata: Metadata = {
  title: "Hybrid Checkout",
  description: "Complete your ÀSÀ order via instant Paystack settlement or WhatsApp Private Concierge.",
};

export default function CheckoutPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="py-36 text-center text-sm text-[#5E554B]">Loading Atelier Checkout...</div>}>
        <CheckoutClient />
      </Suspense>
    </StorefrontShell>
  );
}
