"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { PaymentCheckoutDialog } from "@/components/payments/PaymentCheckoutDialog";
import { CheckoutItemType } from "@/lib/checkout";
import { isStudentLoggedIn } from "@/lib/student-auth";
import { staticPush } from "@/lib/static-nav";

type RazorpayCheckoutButtonProps = {
  itemType: CheckoutItemType;
  itemId: number;
  itemTitle: string;
  price: number;
  pricingPlanId?: number;
  className?: string;
  successRedirect?: string;
  label?: string;
  guestLabel?: string;
  icon?: ReactNode;
  purchasedLabel?: string;
  alreadyPurchased?: boolean;
  onPurchased?: () => void;
};

export function RazorpayCheckoutButton({
  itemType,
  itemId,
  itemTitle,
  price,
  pricingPlanId,
  className,
  successRedirect,
  label,
  icon,
  guestLabel = "Login to Purchase",
  purchasedLabel = "Already Purchased",
  alreadyPurchased = false,
  onPurchased,
}: RazorpayCheckoutButtonProps) {
  const [purchased, setPurchased] = useState(alreadyPurchased);
  const [open, setOpen] = useState(false);
  const [loginHref, setLoginHref] = useState("/login");

  useEffect(() => {
    setPurchased(alreadyPurchased);
  }, [alreadyPurchased]);

  useEffect(() => {
    setLoginHref(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
  }, []);

  if (purchased) {
    return (
      <span className={className || "inline-flex h-12 items-center justify-center rounded-lg bg-[#ecfdf3] px-5 text-sm font-extrabold text-[#027a48]"}>
        {purchasedLabel}
      </span>
    );
  }

  const glyph = icon ?? <ShoppingBag className="size-4" />;

  if (!isStudentLoggedIn()) {
    return (
      <Link
        href={loginHref}
        className={className || "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#ffd21f] text-sm font-extrabold text-[#050808] transition hover:bg-[#ffe164]"}
      >
        {glyph} {guestLabel}
      </Link>
    );
  }

  const buttonLabel = label || (price <= 0 ? "Enroll Free" : "Purchase Now");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className || "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#ffd21f] text-sm font-extrabold text-[#050808] transition hover:bg-[#ffe164]"}
      >
        {glyph}
        {buttonLabel}
      </button>
      {open ? (
        <PaymentCheckoutDialog
          itemType={itemType}
          itemId={itemId}
          itemTitle={itemTitle}
          price={price}
          pricingPlanId={pricingPlanId}
          onClose={() => setOpen(false)}
          onSuccess={() => {
            setPurchased(true);
            onPurchased?.();
            if (successRedirect) {
              staticPush(successRedirect);
            }
          }}
        />
      ) : null}
    </>
  );
}
