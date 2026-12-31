"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Lock } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("atelier@asa-atelier.ng");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Invalid credentials.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoEnter = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await fetch("/api/admin/auth/demo", { method: "POST" });
      if (!res.ok) throw new Error("Unable to enter Studio Preview.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview unavailable.");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3EC] px-5 py-12 text-[#141210]">
      <div className="w-full max-w-[430px] border border-[#141210]/14 bg-[#EFE9DF]/70 p-8 sm:p-10">
        <div className="text-center">
          <p className="font-display text-4xl font-medium tracking-[0.18em] text-[#141210]">
            {BRAND_CONFIG.name}
          </p>
          <p className="mt-1 text-xs tracking-[0.14em] uppercase text-[#8C5A3C]">
            Atelier Studio · Operations
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#3D352E]">
              Studio Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-[#141210]/18 bg-white/80 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-medium text-[#3D352E]">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Atelier password"
              className="mt-1.5 w-full border border-[#141210]/18 bg-white/80 px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="border border-[#9F2D20]/30 bg-[#9F2D20]/8 px-3 py-2 text-xs text-[#9F2D20]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing in..." : "Sign In to Atelier Studio"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-[11px] text-[#5E554B]">
          <span className="h-px flex-1 bg-[#141210]/12" />
          <span>OR</span>
          <span className="h-px flex-1 bg-[#141210]/12" />
        </div>

        <button
          type="button"
          disabled={demoLoading}
          onClick={handleDemoEnter}
          className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 border border-[#8C5A3C] bg-transparent text-xs font-medium tracking-[0.12em] uppercase text-[#8C5A3C] transition-colors hover:bg-[#8C5A3C] hover:text-[#F7F3EC] disabled:opacity-60"
        >
          <Eye className="h-4 w-4" />
          {demoLoading ? "Opening Preview..." : "Enter Studio Preview"}
        </button>
        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[#5E554B]">
          Inspect live orders, bespoke measurements, Paystack vs. WhatsApp analytics, and batch
          inventory in guarded preview mode.
        </p>

        <div className="mt-8 border-t border-[#141210]/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#5E554B] hover:text-[#141210]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to ÀSÀ Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
