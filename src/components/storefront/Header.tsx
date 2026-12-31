"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { BRAND_CONFIG, CurrencyCode } from "@/config/brand";
import { useStore } from "@/components/providers/StoreProvider";

const CURRENCIES: CurrencyCode[] = ["NGN", "GBP", "USD"];

const NAV_LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/#heritage", label: "Heritage" },
  { href: "/#atelier-fit", label: "Atelier Fit" },
];

export function Header() {
  const pathname = usePathname();
  const { currency, setCurrency, itemCount, setBagOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const solidHeader = !isHome || scrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        solidHeader
          ? "bg-[#F7F3EC]/96 text-[#141210] shadow-[0_1px_18px_rgba(20,18,16,0.06)]"
          : "bg-gradient-to-b from-[#0E0C0A]/70 via-[#0E0C0A]/28 to-transparent text-[#F7F3EC]"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left Navigation (Desktop) */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[12px] font-medium tracking-[0.12em] uppercase transition-colors duration-200 ${
                  solidHeader
                    ? active
                      ? "text-[#8C5A3C] underline underline-offset-8"
                      : "text-[#141210]/85 hover:text-[#8C5A3C]"
                    : active
                      ? "text-[#E2C29F] underline underline-offset-8"
                      : "text-[#F7F3EC]/88 hover:text-[#F7F3EC]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center md:hidden ${
            solidHeader ? "text-[#141210]" : "text-[#F7F3EC]"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>

        {/* Centered Maison Wordmark */}
        <Link
          href="/"
          className={`font-display text-[30px] font-medium tracking-[0.22em] transition-opacity hover:opacity-80 sm:text-[34px] ${
            solidHeader ? "text-[#141210]" : "text-[#F7F3EC]"
          }`}
          aria-label={`${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`}
        >
          {BRAND_CONFIG.name}
        </Link>

        {/* Right Controls: Currency Switcher + Atelier Bag */}
        <div className="flex items-center gap-3 sm:gap-5">
          <div
            role="group"
            aria-label="Currency selector"
            className={`inline-flex items-center border p-0.5 transition-colors ${
              solidHeader
                ? "border-[#141210]/18 bg-[#EFE9DF]/85"
                : "border-[#F7F3EC]/25 bg-[#0E0C0A]/45"
            }`}
          >
            {CURRENCIES.map((code) => {
              const active = currency === code;
              const sym = BRAND_CONFIG.currencies[code].symbol;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={active}
                  className={`min-h-[34px] min-w-[34px] cursor-pointer px-2 text-xs font-medium tabular-nums transition-colors duration-200 sm:px-2.5 ${
                    solidHeader
                      ? active
                        ? "bg-[#141210] text-[#F7F3EC]"
                        : "text-[#141210]/70 hover:text-[#141210]"
                      : active
                        ? "bg-[#F7F3EC] text-[#141210]"
                        : "text-[#F7F3EC]/80 hover:text-[#F7F3EC]"
                  }`}
                >
                  {sym}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            aria-label={`Open Atelier Bag (${itemCount} items)`}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[12px] font-medium tracking-[0.12em] uppercase transition-colors ${
              solidHeader
                ? "text-[#141210] hover:text-[#8C5A3C]"
                : "text-[#F7F3EC] hover:text-[#E2C29F]"
            }`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums text-xs font-medium">({itemCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#141210]/10 bg-[#F7F3EC] px-6 py-6 text-[#141210] md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center border-b border-[#141210]/8 text-base font-normal text-[#141210] hover:text-[#8C5A3C]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-4 flex min-h-[48px] items-center justify-center bg-[#141210] text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC]"
            >
              Proceed to Atelier Bag ({itemCount})
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
