"use client";

import React, { useState } from "react";
import { Building2, CreditCard, Lock, Smartphone, X } from "lucide-react";

interface Props {
  open: boolean;
  reference: string;
  simulatorToken: string;
  orderNumber: string;
  customerEmail: string;
  displayTotal: string;
  totalNgn: number;
  onClose: () => void;
  onVerified: (orderNumber: string) => void;
}

export function PaystackSimulatorModal({
  open,
  reference,
  simulatorToken,
  orderNumber,
  customerEmail,
  displayTotal,
  totalNgn,
  onClose,
  onVerified,
}: Props) {
  const [channel, setChannel] = useState<"card" | "bank_transfer" | "ussd">("card");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const formattedNgn = `₦${new Intl.NumberFormat("en-NG").format(totalNgn)}`;

  const handleCompleteTestPayment = async () => {
    setError(null);
    setProcessing(true);
    try {
      const res = await fetch("/api/checkout/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          simulatorToken,
          simulatorChannel: channel,
        }),
      });
      const json = (await res.json()) as { error?: string; order?: { orderNumber: string } };
      if (!res.ok) {
        throw new Error(json.error || "Unable to verify Paystack test settlement.");
      }
      onVerified(json.order?.orderNumber || orderNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment verification failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paystack Test Mode Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141210]/60 p-4"
    >
      <div className="w-full max-w-[440px] border border-[#141210]/15 bg-[#F7F3EC] text-[#141210] shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#141210]/10 bg-[#141210] px-6 py-4 text-[#F7F3EC]">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#A67C52]">
              Paystack Checkout · Test Mode
            </p>
            <p className="mt-0.5 text-sm font-medium">{customerEmail}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right tabular-nums">
              <p className="text-base font-semibold">{formattedNgn}</p>
              <p className="text-[11px] text-[#F7F3EC]/65">{displayTotal}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Paystack Checkout"
              className="cursor-pointer p-1 text-[#F7F3EC]/70 hover:text-[#F7F3EC]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Payment Channel Tabs */}
        <div className="grid grid-cols-3 border-b border-[#141210]/10 bg-[#EFE9DF]">
          {[
            { id: "card" as const, label: "Card", icon: CreditCard },
            { id: "bank_transfer" as const, label: "Transfer", icon: Building2 },
            { id: "ussd" as const, label: "USSD", icon: Smartphone },
          ].map(({ id, label, icon: Icon }) => {
            const active = channel === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setChannel(id)}
                className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-b-2 border-[#141210] bg-[#F7F3EC] text-[#141210]"
                    : "text-[#5E554B] hover:text-[#141210]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Channel Details */}
        <div className="p-6">
          {channel === "card" && (
            <div className="space-y-3.5">
              <p className="text-xs text-[#5E554B]">
                Pre-loaded Paystack Test Card (Visa / Mastercard / Verve)
              </p>
              <div className="border border-[#141210]/15 bg-white/80 p-3.5 text-sm tabular-nums">
                <p className="text-[11px] uppercase tracking-wider text-[#5E554B]">Card Number</p>
                <p className="mt-1 font-medium tracking-widest">4084 0840 8408 4081</p>
                <div className="mt-3 grid grid-cols-2 gap-4 border-t border-[#141210]/8 pt-2.5 text-xs">
                  <div>
                    <span className="text-[#5E554B]">Expiry: </span>
                    <span className="font-medium">12 / 29</span>
                  </div>
                  <div>
                    <span className="text-[#5E554B]">CVV: </span>
                    <span className="font-medium">408</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {channel === "bank_transfer" && (
            <div className="space-y-3 text-sm">
              <p className="text-xs text-[#5E554B]">
                Instant Paystack Virtual Account (Test Settlement)
              </p>
              <div className="space-y-2 border border-[#141210]/15 bg-white/80 p-4 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#5E554B]">Bank</span>
                  <span className="font-medium">Paystack-Titan Trust</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E554B]">Account Number</span>
                  <span className="font-medium">9840 1122 88</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E554B]">Exact Amount</span>
                  <span className="font-medium">{formattedNgn}</span>
                </div>
              </div>
            </div>
          )}

          {channel === "ussd" && (
            <div className="space-y-3 text-sm">
              <p className="text-xs text-[#5E554B]">
                Dial from your registered Nigerian bank line (Test Mode)
              </p>
              <div className="border border-[#141210]/15 bg-white/80 p-4 text-center tabular-nums">
                <p className="text-xs text-[#5E554B]">GTBank / Zenith / Access USSD Code</p>
                <p className="mt-2 font-mono text-lg font-semibold text-[#141210]">
                  *737*000*8408#
                </p>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 border border-[#9F2D20]/30 bg-[#9F2D20]/8 px-3 py-2 text-xs text-[#9F2D20]">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handleCompleteTestPayment}
            className="mt-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {processing ? "Verifying Settlement..." : `Authorize ${formattedNgn}`}
          </button>

          <p className="mt-3 text-center text-[11px] text-[#5E554B]">
            Ref: <span className="tabular-nums">{reference}</span> · Executes live order &amp; batch stock verification
          </p>
        </div>
      </div>
    </div>
  );
}
