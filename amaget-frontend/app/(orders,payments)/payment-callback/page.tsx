"use client";

import { useCart } from "@/components-utils/cart/items-to-cart";
import Button from "@/components/Auth/button";
import { Svg } from "@/components/Auth/confetti";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Status = "loading" | "success" | "error";

const REDIRECT_DELAY = 4000;

function PaymentCallbackContent() {
  const router = useRouter();
  const { resetCart } = useCart();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const url = process.env.NEXT_PUBLIC_BASEURL;

  const [status, setStatus] = useState<Status>("loading");
  const hasVerified = useRef(false);

  const current: Status = reference ? status : "error";

  useEffect(() => {
    if (!reference || hasVerified.current) return;
    hasVerified.current = true;

    async function verifyPayment() {
      try {
        const res = await fetch(`${url}/payments/verify-payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            reference: reference,
          }),
        });
        if (res.status === 401) {
          router.push("/login");
        }
        if (!res.ok) throw new Error("Payment could not be verified");

        const data = await res.json();
        console.log("payment verification:", data);

        resetCart();

        setStatus("success");
      } catch (error) {
        console.error("verify payment error:", error);
        setStatus("error");
      }
    }

    verifyPayment();
  }, [reference, url]);

  useEffect(() => {
    if (status !== "success") return;

    const timer = setTimeout(
      () => router.push(`/order-confirmation?reference=${reference}`),
      REDIRECT_DELAY,
    );
    return () => clearTimeout(timer);
  }, [status, router]);

  //  screen fades in
  const fadeIn =
    "transition-all duration-500 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none";

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-md rounded-3xl bg-card px-6 py-10 text-center shadow-sm sm:max-w-lg sm:px-12 sm:py-14 2xl:max-w-xl">
        <div aria-live="polite">
          {current === "loading" && (
            <div key="loading" className={fadeIn}>
              <div className="relative mx-auto grid size-24 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary/20 motion-reduce:animate-none" />
                <span className="absolute inset-3 rounded-full bg-primary/10" />
                <Svg className="relative size-9 text-primary">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <path d="M2 10h20" />
                </Svg>
              </div>
              <h1 className="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">
                Confirming your payment...
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                Please don’t close or refresh this page.
              </p>
            </div>
          )}

          {current === "success" && (
            <div key="success" className={fadeIn}>
              <span className="mx-auto grid size-24 place-items-center rounded-3xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Svg className="size-12">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m9 12 2 2 4-4" />
                </Svg>
              </span>
              <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">
                Order Successful!
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                Congratulations! Your payment was successful and we’ve received
                your order.
              </p>

              <p className="mt-8 text-sm text-foreground/60">
                Taking you back to the homepage...
              </p>
              {/* Progress bar that fills over the redirect delay */}
              <div className="mx-auto mt-3 h-1 w-40 overflow-hidden rounded-full bg-border">
                <div className="h-full w-full bg-emerald-500 transition-[width] duration-[4000ms] ease-linear starting:w-0 motion-reduce:transition-none" />
              </div>
            </div>
          )}

          {current === "error" && (
            <div key="error" className={fadeIn}>
              <span className="mx-auto grid size-20 place-items-center rounded-2xl bg-red-500/10 text-red-600 sm:size-24 dark:text-red-400">
                <Svg className="size-10 sm:size-12">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m15 9-6 6M9 9l6 6" />
                </Svg>
              </span>
              <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">
                Order Failed
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                We couldn’t confirm your payment. If money was taken from your
                account, please contact support and we’ll help you right away.
              </p>
              {reference && (
                <p className="mt-4 text-sm break-all text-foreground/60">
                  Reference: {reference}
                </p>
              )}
              <Button
                className="mt-8 w-full sm:w-auto"
                onClick={() => router.push("/")}
              >
                Back to Home
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={null}>
      <PaymentCallbackContent />
    </Suspense>
  );
}
