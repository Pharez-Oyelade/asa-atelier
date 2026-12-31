import React from "react";
import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

export function Footer() {
  return (
    <footer className="border-t border-[#141210]/12 bg-[#141210] text-[#F7F3EC]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="font-display text-3xl font-medium tracking-[0.2em] text-[#F7F3EC]"
            >
              {BRAND_CONFIG.name}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F7F3EC]/72">
              {BRAND_CONFIG.tagline}. Hand-finished ready-to-wear and bespoke silhouettes crafted in{" "}
              {BRAND_CONFIG.city} from Abeokuta Adire silk, Iseyin Aso-Oke, and raw organic linen.
            </p>
            <p className="mt-6 text-xs text-[#F7F3EC]/55">
              {BRAND_CONFIG.studioAddress} · By private appointment &amp; online dispatch
            </p>
          </div>

          {/* Maison Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#A67C52]">
              Maison
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F3EC]/80">
              <li>
                <Link href="/collections" className="transition-colors hover:text-[#F7F3EC]">
                  Collection 01
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="transition-colors hover:text-[#F7F3EC]">
                  Editorial Lookbook
                </Link>
              </li>
              <li>
                <Link href="/#heritage" className="transition-colors hover:text-[#F7F3EC]">
                  Craft &amp; Provenance
                </Link>
              </li>
              <li>
                <Link href="/#atelier-fit" className="transition-colors hover:text-[#F7F3EC]">
                  Bespoke Tailoring
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Services */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#A67C52]">
              Dispatch &amp; Concierge
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F3EC]/80">
              <li>Lagos Courier — 1–2 days</li>
              <li>Abuja &amp; Nationwide — 2–4 days</li>
              <li>London &amp; Europe DHL — 4–6 days</li>
              <li>US &amp; Canada DHL — 5–7 days</li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#A67C52]">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F3EC]/80">
              <li>
                <a
                  href={`mailto:${BRAND_CONFIG.supportEmail}`}
                  className="transition-colors hover:text-[#F7F3EC]"
                >
                  {BRAND_CONFIG.supportEmail}
                </a>
              </li>
              <li>
                <Link href="/checkout" className="transition-colors hover:text-[#F7F3EC]">
                  Private WhatsApp Order
                </Link>
              </li>
              <li className="text-[#F7F3EC]/60">{BRAND_CONFIG.instagramHandle}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#F7F3EC]/12 pt-8 text-xs text-[#F7F3EC]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND_CONFIG.name} Atelier Lagos. All rights reserved.</p>
          <p>Prices displayed in NGN (₦), GBP (£), and USD ($) · Instant Paystack &amp; Private Concierge</p>
        </div>
      </div>
    </footer>
  );
}
