"use client";
import Button from "@/components/Auth/button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const deliveryStatus = "Order confirmed";

type OrderDetailsProps = {
  payment_reference: string;
  order_number: string;
  amount: number;
  payment_status: string;
  subtotal: number;
  total_amount: number;
  updated_at: string;
};

const css = `
@media (prefers-reduced-motion: no-preference) {
  .amaget-drive { animation: amaget-drive 1s cubic-bezier(.22,.9,.3,1) both; }
  .amaget-bob { animation: amaget-bob 1.1s ease-in-out 1s infinite; }
  .amaget-road { animation: amaget-road .7s linear infinite; }
  .amaget-wheel { animation: amaget-spin 2s linear infinite; }
  .amaget-pop { animation: amaget-pop .6s ease-out both; }
  .amaget-rise { animation: amaget-rise .7s ease-out both; }
}
@keyframes amaget-drive { from { transform: translateX(-140px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes amaget-bob { 50% { transform: translateY(-1.5px); } }
@keyframes amaget-road { to { stroke-dashoffset: -32; } }
@keyframes amaget-spin { to { transform: rotate(360deg); } }
@keyframes amaget-pop { 0% { transform: scale(0); opacity: 0; } 65% { transform: scale(1.25); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
@keyframes amaget-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
`;

const sparkle =
  "M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5Z";

function DeliveryScene() {
  return (
    <svg
      viewBox="0 0 320 180"
      aria-hidden
      className="mx-auto h-auto w-full max-w-xs sm:max-w-sm lg:mx-0"
    >
      {/* Road with moving dashes */}
      <rect
        x="0"
        y="150"
        width="320"
        height="26"
        rx="13"
        className="fill-foreground/10"
      />
      <line
        x1="0"
        y1="163"
        x2="320"
        y2="163"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="18 14"
        className="amaget-road stroke-foreground/30"
      />

      {/* Celebration sparkles: pop in once */}
      <g transform="translate(58 36) scale(1.1)">
        <path
          d={sparkle}
          className="amaget-pop fill-primary"
          style={{ animationDelay: "0.9s" }}
        />
      </g>
      <g transform="translate(268 38)">
        <path
          d={sparkle}
          className="amaget-pop fill-amber-400"
          style={{ animationDelay: "1.05s" }}
        />
      </g>
      <g transform="translate(196 16) scale(0.7)">
        <path
          d={sparkle}
          className="amaget-pop fill-sky-400"
          style={{ animationDelay: "1.2s" }}
        />
      </g>
      <g transform="translate(112 18)">
        <circle
          r="4"
          className="amaget-pop fill-emerald-500"
          style={{ animationDelay: "1.1s" }}
        />
      </g>
      <g transform="translate(294 92)">
        <circle
          r="3.5"
          className="amaget-pop fill-primary"
          style={{ animationDelay: "1.25s" }}
        />
      </g>
      <g transform="translate(28 74)">
        <circle
          r="3.5"
          className="amaget-pop fill-amber-400"
          style={{ animationDelay: "1.15s" }}
        />
      </g>

      {/* Truck: drives in, then bobs gently */}
      <g className="amaget-drive">
        <g className="amaget-bob">
          <rect
            x="60"
            y="56"
            width="132"
            height="74"
            rx="8"
            className="fill-primary"
          />
          <rect
            x="102"
            y="78"
            width="48"
            height="32"
            rx="4"
            fill="none"
            stroke="white"
            strokeWidth="3"
          />
          <path d="M126 78 V110" stroke="white" strokeWidth="3" />
          <path
            d="M192 78 H232 L262 108 V130 H192 Z"
            className="fill-foreground"
          />
          <path d="M204 88 H228 L246 106 H204 Z" className="fill-card" />
          <rect
            x="60"
            y="124"
            width="202"
            height="10"
            rx="3"
            className="fill-foreground"
          />

          {[100, 226].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="136" r="15" className="fill-foreground" />
              <circle cx={cx} cy="136" r="6" className="fill-card" />
              <path
                d={`M${cx} 130 V142 M${cx - 6} 136 H${cx + 6}`}
                strokeWidth="2"
                className="amaget-wheel stroke-foreground"
                style={{ transformOrigin: `${cx}px 136px` }}
              />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <dt className="text-foreground/70">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order details"
      className="mt-2 divide-y divide-border"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-4">
          <div className="h-5 w-24 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
          <div className="h-5 w-32 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function errorMessage(status: number, serverMessage?: string) {
  if (status >= 500) {
    return "Something went wrong on our side. Please try again in a moment.";
  }
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) {
    return "Please sign in to view this order.";
  }
  if (status === 404) return "We couldn’t find an order for this payment.";
  return "We couldn’t load your order details.";
}

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<OrderDetailsProps | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const BaseUrl = process.env.NEXT_PUBLIC_BASEURL;

  const reference = searchParams.get("reference");
  
  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrderDetails() {
      if (!reference) {
        setError("Payment reference is missing.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${BaseUrl}/payments/display-order-details`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ reference }),
          signal: controller.signal,
        });
        const result = await res.json().catch(() => ({}));

        if (!res.ok) {
          setError(errorMessage(res.status, result.message));
          return;
        }

        if (!result.order_number) {
          setError("We couldn’t read your order details.");
          return;
        }

        setOrderDetails(result);
        console.log("fetch order details:", result);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;

        setError(
          err instanceof TypeError
            ? "Can’t reach the server. Check your connection and try again."
            : "Something went wrong. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchOrderDetails();

    return () => controller.abort();
  }, [reference, BaseUrl]);

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 sm:px-6 lg:px-10">
      <style>{css}</style>

      <div className="grid w-full max-w-md gap-8 sm:max-w-xl lg:max-w-5xl lg:grid-cols-2 lg:gap-x-16 lg:gap-y-8 2xl:max-w-6xl">
        {/* Illustration, heading and message */}
        <section className="text-center lg:self-end lg:text-left">
          <DeliveryScene />
          <h1
            className="amaget-rise mt-6 text-3xl font-semibold tracking-tight sm:text-4xl 2xl:text-5xl"
            style={{ animationDelay: "0.8s" }}
          >
            Your Order Is on Its Way!
          </h1>
          <p
            className="amaget-rise mt-3 text-base leading-7 text-foreground/70 sm:text-lg"
            style={{ animationDelay: "0.95s" }}
          >
            Thank you for shopping with Amaget. Your order has been successfully
            placed, and we’re getting it ready for delivery.
          </p>
        </section>

        {/* Order details */}
        <section
          aria-labelledby="order-summary"
          aria-busy={loading}
          className="amaget-rise rounded-3xl bg-card px-6 py-6 shadow-sm sm:px-8 sm:py-8 lg:row-span-2 lg:self-center"
          style={{ animationDelay: "1.1s" }}
        >
          <h2 id="order-summary" className="text-xl font-semibold">
            Order summary
          </h2>

          {loading ? (
            <SummarySkeleton />
          ) : error || !orderDetails ? (
            <div role="alert" className="py-8 text-center">
              <p className="font-semibold">
                We couldn’t load your order details
              </p>
              <p className="mt-1 text-sm text-foreground/70">{error}</p>
              {/* Retrying makes no sense if the link has no reference */}
              {reference && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Try again
                </button>
              )}
            </div>
          ) : (
            <dl className="mt-2 divide-y divide-border">
              <Row label="Order number">{orderDetails.order_number}</Row>
              <Row label="Order date">
                {formatDate(orderDetails.updated_at)}
              </Row>
              <Row label="Total paid">
                <span className="text-xl">
                  ₦{Number(orderDetails.total_amount).toLocaleString("en-NG")}
                </span>
              </Row>
              <Row label="Payment status">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-700 capitalize dark:text-emerald-400">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="size-4"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                  {orderDetails.payment_status}
                </span>
              </Row>
              <Row label="Delivery status">
                <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-sm">
                  <span className="size-2 rounded-full bg-primary" />
                  {deliveryStatus}
                </span>
              </Row>
            </dl>
          )}
        </section>

        {/* Actions */}
        <div
          className="amaget-rise flex flex-col gap-3 sm:flex-row sm:justify-center lg:self-start lg:justify-start"
          style={{ animationDelay: "1.25s" }}
        >
          {/* TODO: connect tracking here. For example, wrap this in a <Link> to your
              tracking page using orderDetails.order_number, or add an onClick that opens it. */}
          <Button className="sm:min-w-44" disabled={!orderDetails}>
            Track Package
          </Button>

          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-card px-6 text-base font-semibold transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={null}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
