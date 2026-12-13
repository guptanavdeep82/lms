"use client";

import { useEffect, useState } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { quoteCheckout, startRazorpayCheckout, type CheckoutItemType, type CheckoutQuote } from "@/lib/checkout";
import { formatInr } from "@/lib/packages";
import { getStudentSession } from "@/lib/student-auth";

type PaymentCheckoutDialogProps = {
  itemType: CheckoutItemType;
  itemId: number;
  itemTitle: string;
  price: number;
  pricingPlanId?: number;
  onClose: () => void;
  onSuccess: () => void;
};

export function PaymentCheckoutDialog({
  itemType,
  itemId,
  itemTitle,
  price,
  pricingPlanId,
  onClose,
  onSuccess,
}: PaymentCheckoutDialogProps) {
  const [coupon, setCoupon] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [applying, setApplying] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const payable = quote?.final_amount ?? price;
  const discount = quote?.discount_amount ?? 0;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paying) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, paying]);

  const applyCoupon = async (code: string) => {
    const session = getStudentSession();
    if (!session?.email) {
      throw new Error("Please login to complete your purchase.");
    }

    const next = await quoteCheckout({
      email: session.email,
      itemType,
      itemId,
      couponCode: code,
      pricingPlanId,
    });
    setQuote(next);
    setAppliedCode(next.coupon_code || code);
    return next;
  };

  const handleApply = async () => {
    const code = coupon.trim();
    setError("");
    if (!code) {
      setQuote(null);
      setAppliedCode("");
      return;
    }

    setApplying(true);
    try {
      await applyCoupon(code);
    } catch (applyError) {
      setQuote(null);
      setAppliedCode("");
      setError(applyError instanceof Error ? applyError.message : "Invalid coupon code.");
    } finally {
      setApplying(false);
    }
  };

  const handlePay = async () => {
    const session = getStudentSession();
    if (!session?.email) {
      setError("Please login to complete your purchase.");
      return;
    }

    const code = coupon.trim();
    setPaying(true);
    setError("");

    try {
      if (code && code.toUpperCase() !== appliedCode.toUpperCase()) {
        await applyCoupon(code);
      }

      await startRazorpayCheckout({
        email: session.email,
        itemType,
        itemId,
        itemTitle,
        couponCode: code || undefined,
        pricingPlanId,
        onSuccess: () => onSuccess(),
      });
      onClose();
    } catch (payError) {
      setError(payError instanceof Error ? payError.message : "Payment failed.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#050808]/55 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-checkout-title">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close payment" onClick={() => !paying && onClose()} />
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
        <div className="bg-gradient-to-br from-[#172a69] via-[#0957D3] to-[#0538A1] px-5 py-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/70">Checkout</p>
              <h2 id="payment-checkout-title" className="mt-1 text-xl font-extrabold tracking-[-0.03em]">Complete payment</h2>
            </div>
            <button type="button" onClick={onClose} disabled={paying} className="grid size-9 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-60" aria-label="Close">
              <X className="size-4" />
            </button>
          </div>
          <p className="mt-3 text-sm font-semibold text-white/85">{itemTitle}</p>
        </div>

        <div className="grid gap-4 px-5 py-5">
          <div className="flex items-center justify-between rounded-2xl bg-[#f5f8fc] px-4 py-3">
            <span className="text-sm font-bold text-[#667085]">Price</span>
            <span className="text-sm font-extrabold text-[#172a69]">{formatInr(quote?.amount ?? price)}</span>
          </div>

          <label className="grid gap-2">
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#667085]">Coupon code</span>
            <div className="flex gap-2">
              <div className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-[#d9e3f5] bg-white px-3">
                <Tag className="size-4 text-[#0957D3]" />
                <input
                  value={coupon}
                  onChange={(event) => {
                    setCoupon(event.target.value.toUpperCase());
                    setAppliedCode("");
                    setQuote(null);
                  }}
                  placeholder="Enter coupon"
                  className="w-full bg-transparent text-sm font-extrabold tracking-wide text-[#111827] outline-none placeholder:font-semibold placeholder:tracking-normal placeholder:text-[#98a2b3]"
                  autoComplete="off"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleApply()}
                disabled={applying || paying}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[#172a69] px-4 text-sm font-extrabold text-[#172a69] hover:bg-[#eef3fb] disabled:opacity-60"
              >
                {applying ? <Loader2 className="size-4 animate-spin" /> : "Apply"}
              </button>
            </div>
          </label>

          {appliedCode && discount > 0 ? (
            <div className="grid gap-2 rounded-2xl border border-[#abefc6] bg-[#ecfdf3] px-4 py-3 text-sm font-bold text-[#027a48]">
              <div className="flex items-center justify-between">
                <span>{appliedCode} applied</span>
                <span>-{formatInr(discount)}</span>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-[#eaecf0] pt-3">
            <span className="text-sm font-extrabold text-[#111827]">Payable</span>
            <span className="text-2xl font-extrabold tracking-[-0.04em] text-[#172a69]">{formatInr(payable)}</span>
          </div>

          {error ? <p className="rounded-xl bg-[#fef3f2] px-3 py-2 text-sm font-semibold text-[#b42318]">{error}</p> : null}

          <button
            type="button"
            onClick={() => void handlePay()}
            disabled={paying || applying}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ffd21f] text-sm font-extrabold text-[#050808] hover:bg-[#ffe164] disabled:opacity-70"
          >
            {paying ? <Loader2 className="size-4 animate-spin" /> : null}
            {paying ? "Opening payment..." : payable <= 0 ? "Enroll free" : `Pay ${formatInr(payable)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
