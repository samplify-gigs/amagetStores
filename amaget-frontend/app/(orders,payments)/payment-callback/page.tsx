"use client";

import Button from "@/components/Auth/button";
import { Svg } from "@/components/Auth/confetti";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Status = "loading" | "success" | "error";

// How long the success screen stays before going home. If you change it,
// also change duration-[4000ms] on the progress bar below.
const REDIRECT_DELAY = 4000;

function PaymentCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Paystack sends the customer back to this page with ?reference=...
  const reference = searchParams.get("reference");
  const url = process.env.NEXT_PUBLIC_BASEURL;

  const [status, setStatus] = useState<Status>("loading");
  const hasVerified = useRef(false); // stops the request from running twice

  // No reference in the link means there is nothing to verify.
  const current: Status = reference ? status : "error";

  // 1) Ask our backend to verify the payment (the secret key stays on the server).
  useEffect(() => {
    if (!reference || hasVerified.current) return;
    hasVerified.current = true;

    async function verifyPayment() {
      try {
        // ▶ TODO: use your real verification endpoint and method here.
        //   This GET with a query string is only an example. Match what your backend
        //   expects, and add any headers it needs (e.g. Authorization).
        const res = await fetch(
          `${url}/REPLACE_WITH_YOUR_VERIFY_ENDPOINT?reference=${encodeURIComponent(reference!)}`,
        );

        // Here success = the backend answered with an OK status.
        // If your backend answers 200 even when the payment failed, check the
        // success field it returns (e.g. `const data = await res.json()`) before
        // calling setStatus("success").
        if (!res.ok) throw new Error("Payment could not be verified");

        setStatus("success");
      } catch (error) {
        console.error("verify payment error:", error);
        setStatus("error");
      }
    }

    verifyPayment();
  }, [reference, url]);

  // 2) After a successful payment, go to the homepage after a short delay.
  useEffect(() => {
    if (status !== "success") return;

    const timer = setTimeout(() => router.push("/"), REDIRECT_DELAY);
    return () => clearTimeout(timer); // cleanup if the user leaves first
  }, [status, router]);

  // Each screen fades in when it appears (the starting: classes).
  const fadeIn = "transition-all duration-500 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none";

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
              <h1 className="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">Confirming your payment...</h1>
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
              <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">Order Successful!</h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                Congratulations! Your payment was successful and we’ve received your order.
              </p>

              <p className="mt-8 text-sm text-foreground/60">Taking you back to the homepage...</p>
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
              <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">Order Failed</h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                We couldn’t confirm your payment. If money was taken from your account, please contact support and we’ll
                help you right away.
              </p>
              {reference && <p className="mt-4 text-sm break-all text-foreground/60">Reference: {reference}</p>}
              <Button className="mt-8 w-full sm:w-auto" onClick={() => router.push("/")}>
                Back to Home
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// useSearchParams must sit inside <Suspense>, or the production build fails.
export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={null}>
      <PaymentCallbackContent />
    </Suspense>
  );
}