import Button from "@/components/Auth/button";
import Link from "next/link";

export const metadata = { title: "Order confirmed" };

// Mock data for now. Replace with the real order later.
const order = {
  number: "AMG-20481937",
  date: "1 December 2026, 2:15 PM",
  total: 1485000,
  paymentStatus: "Paid",
  deliveryStatus: "Order confirmed",
};

// Motion lives here and only runs for people who haven't asked for reduced motion.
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

// A 4-point sparkle centred on 0,0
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

export default function OrderConfirmationPage() {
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
          className="amaget-rise rounded-3xl bg-card px-6 py-6 shadow-sm sm:px-8 sm:py-8 lg:row-span-2 lg:self-center"
          style={{ animationDelay: "1.1s" }}
        >
          <h2 id="order-summary" className="text-xl font-semibold">
            Order summary
          </h2>
          <dl className="mt-2 divide-y divide-border">
            <Row label="Order number">{order.number}</Row>
            <Row label="Order date">{order.date}</Row>
            <Row label="Total paid">
              <span className="text-xl">
                ₦{order.total.toLocaleString("en-NG")}
              </span>
            </Row>
            <Row label="Payment status">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-700 dark:text-emerald-400">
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
                {order.paymentStatus}
              </span>
            </Row>
            <Row label="Delivery status">
              <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-sm">
                <span className="size-2 rounded-full bg-primary" />
                {order.deliveryStatus}
              </span>
            </Row>
          </dl>
        </section>

        {/* Actions */}
        <div
          className="amaget-rise flex flex-col gap-3 sm:flex-row sm:justify-center lg:self-start lg:justify-start"
          style={{ animationDelay: "1.25s" }}
        >
          {/* TODO: connect tracking here. For example, wrap this in a <Link> to your
              tracking page using order.number, or add an onClick that opens it. */}
          <Button className="sm:min-w-44">Track Package</Button>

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
