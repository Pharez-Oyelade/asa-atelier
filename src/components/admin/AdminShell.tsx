"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders & Bespoke", icon: ShoppingBag },
  { href: "/admin/products", label: "Drops & Batches", icon: Package },
  { href: "/admin/waitlist", label: "Waitlist Demand", icon: Bell },
];

export function AdminShell({
  children,
  isDemo = false,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  isDemo?: boolean;
  title: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F3EC] text-[#141210]">
      {/* Desktop Obsidian Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between bg-[#141210] text-[#F7F3EC] lg:flex">
        <div>
          <div className="border-b border-[#F7F3EC]/10 px-6 py-5">
            <Link
              href="/admin"
              className="font-display text-2xl font-medium tracking-[0.18em] text-[#F7F3EC]"
            >
              {BRAND_CONFIG.name}
            </Link>
            <p className="mt-0.5 text-[11px] tracking-[0.12em] uppercase text-[#A67C52]">
              Atelier Studio
            </p>
          </div>

          <nav aria-label="Studio navigation" className="space-y-1 p-3">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex min-h-[42px] items-center gap-3 px-3.5 text-xs font-medium tracking-[0.04em] transition-colors ${
                    active
                      ? "bg-[#8C5A3C] text-[#F7F3EC]"
                      : "text-[#F7F3EC]/75 hover:bg-[#F7F3EC]/8 hover:text-[#F7F3EC]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#F7F3EC]/10 p-4">
          <Link
            href="/"
            className="flex min-h-[38px] items-center justify-between px-3 text-xs text-[#F7F3EC]/75 transition-colors hover:bg-[#F7F3EC]/8 hover:text-[#F7F3EC]"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 px-3 text-xs text-[#F7F3EC]/70 transition-colors hover:bg-[#F7F3EC]/8 hover:text-[#F7F3EC]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Operational Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Studio Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#141210]/10 bg-[#F7F3EC]/96 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle studio menu"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#141210]/15 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-[#141210] sm:text-lg">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-[#5E554B]">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isDemo && (
              <span className="border border-[#8C5A3C]/40 bg-[#8C5A3C]/10 px-3 py-1 text-[11px] font-medium text-[#8C5A3C]">
                Studio Preview · Seed Guarded
              </span>
            )}
            <Link
              href="/"
              className="hidden border border-[#141210]/15 px-3 py-1.5 text-xs text-[#3D352E] hover:border-[#141210] sm:inline-flex"
            >
              Live Storefront
            </Link>
          </div>
        </header>

        {/* Mobile Drawer Nav */}
        {mobileOpen && (
          <nav className="border-b border-[#141210]/12 bg-[#141210] p-3 text-[#F7F3EC] lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[42px] items-center gap-2 px-3 text-xs ${
                      active ? "bg-[#8C5A3C] text-[#F7F3EC]" : "bg-[#F7F3EC]/6 text-[#F7F3EC]/85"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
