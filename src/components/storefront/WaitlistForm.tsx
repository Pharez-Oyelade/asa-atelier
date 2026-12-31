"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface Props {
  productId?: string;
  productSlug?: string;
  productName?: string;
  compact?: boolean;
  dark?: boolean;
}

export function WaitlistForm({
  productId,
  productSlug,
  productName,
  compact = false,
  dark = false,
}: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredSize, setPreferredSize] = useState("M");
  const [notifySms, setNotifySms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedPiece, setSubmittedPiece] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productSlug,
          name,
          email,
          phone,
          preferredSize,
          notifySms,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        entry?: { product?: { name?: string } };
      };
      if (!res.ok) {
        throw new Error(json.error || "Unable to reserve waitlist spot.");
      }
      setSubmittedPiece(json.entry?.product?.name || productName || "Batch 02");
      setName("");
      setEmail("");
      setPhone("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedPiece) {
    return (
      <div
        className={`border p-5 ${
          dark
            ? "border-[#A67C52]/40 bg-[#F7F3EC]/8 text-[#F7F3EC]"
            : "border-[#8C5A3C]/35 bg-[#EFE9DF] text-[#141210]"
        }`}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#8C5A3C]" strokeWidth={1.6} />
          <div>
            <p className="font-display text-xl font-medium">Private Dispatch Reserved</p>
            <p className={`mt-1 text-sm ${dark ? "text-[#F7F3EC]/75" : "text-[#5E554B]"}`}>
              You are registered for early access on <span className="font-medium">{submittedPiece}</span>. Our Victoria Island atelier will notify you 24 hours before public restock.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const inputClass = dark
    ? "w-full border border-[#F7F3EC]/20 bg-[#F7F3EC]/6 px-3.5 py-3 text-sm text-[#F7F3EC] placeholder:text-[#F7F3EC]/45"
    : "w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm text-[#141210] placeholder:text-[#5E554B]/65";

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className={`grid grid-cols-1 gap-3.5 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
        <div>
          <label
            htmlFor={`wl-name-${productSlug || "drop"}`}
            className={`block text-xs ${dark ? "text-[#F7F3EC]/75" : "text-[#3D352E]"}`}
          >
            Full Name
          </label>
          <input
            id={`wl-name-${productSlug || "drop"}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Adaeze Okafor"
            className={`mt-1 ${inputClass}`}
          />
        </div>
        <div>
          <label
            htmlFor={`wl-email-${productSlug || "drop"}`}
            className={`block text-xs ${dark ? "text-[#F7F3EC]/75" : "text-[#3D352E]"}`}
          >
            Email Address
          </label>
          <input
            id={`wl-email-${productSlug || "drop"}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="adaeze@example.com"
            className={`mt-1 ${inputClass}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`wl-phone-${productSlug || "drop"}`}
            className={`block text-xs ${dark ? "text-[#F7F3EC]/75" : "text-[#3D352E]"}`}
          >
            WhatsApp / SMS Number
          </label>
          <input
            id={`wl-phone-${productSlug || "drop"}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 809 000 1122 or +44..."
            className={`mt-1 ${inputClass}`}
          />
        </div>
        <div>
          <label
            htmlFor={`wl-size-${productSlug || "drop"}`}
            className={`block text-xs ${dark ? "text-[#F7F3EC]/75" : "text-[#3D352E]"}`}
          >
            Preferred Fit
          </label>
          <select
            id={`wl-size-${productSlug || "drop"}`}
            value={preferredSize}
            onChange={(e) => setPreferredSize(e.target.value)}
            className={`mt-1 ${inputClass} ${dark ? "bg-[#1E1A16]" : ""}`}
          >
            {["XS", "S", "M", "L", "XL", "BESPOKE"].map((sz) => (
              <option key={sz} value={sz}>
                {sz === "BESPOKE" ? "Bespoke Atelier Measurements" : `Standard Size ${sz}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label
        className={`flex cursor-pointer items-center gap-2.5 text-xs ${
          dark ? "text-[#F7F3EC]/75" : "text-[#5E554B]"
        }`}
      >
        <input
          type="checkbox"
          checked={notifySms}
          onChange={(e) => setNotifySms(e.target.checked)}
          className="h-4 w-4 accent-[#8C5A3C]"
        />
        Send private WhatsApp / SMS alert 24 hours before Batch 02 opens
      </label>

      {error && (
        <p className="text-xs text-[#9F2D20]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center text-xs font-medium tracking-[0.14em] uppercase transition-colors disabled:opacity-60 ${
          dark
            ? "bg-[#F7F3EC] text-[#141210] hover:bg-[#EFE9DF]"
            : "bg-[#141210] text-[#F7F3EC] hover:bg-[#3D352E]"
        }`}
      >
        {submitting
          ? "Registering..."
          : productName
            ? `Join ${productName} Restock Waitlist`
            : "Request Batch 02 Private Access"}
      </button>
    </form>
  );
}
