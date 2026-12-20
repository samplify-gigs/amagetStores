"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { IoArrowBack } from "react-icons/io5";
import { AmagetLogo } from "@/components-utils/Navbar/amagetLogo";
import {
  OrderInfo,
  TrackScene,
  TrackStepper,
  type TrackedDelivery,
} from "@/components/tracking/tracking-ui";
import {
  MissingOrder,
  OrderNotFound,
  TrackingError,
  TrackingSkeleton,
} from "@/components/tracking/tracking-states";

type TrackState = "loading" | "error" | "not-found" | "found";

// TODO: replace with the record returned by your backend.
// `status` is the value saved in the deliveries table (the source of truth).
// To preview each stage, change it to: "pending" | "sent" | "delivered" | "not delivered"
const mockTrackedDelivery: TrackedDelivery = {
  orderNumber: "AMG-20261220-001",
  customerName: "Chinedu Okafor",
  address: "12 Admiralty Way, Lekki Phase 1",
  location: "Lekki, Lagos",
  addressType: "home",
  status: "sent",
};

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function TrackOrderPage() {
  const params = useParams<{ orderNumber?: string[] }>();
  const router = useRouter();

  // 1. Order number from the URL (empty string when it is missing)
  const orderNumber = safeDecode(params.orderNumber?.[0] ?? "").trim();

  // 2. TODO: send `orderNumber` to your backend and set this from the result, e.g. in a useEffect:
  //   fetch(`${process.env.NEXT_PUBLIC_BASEURL}/your-tracking-endpoint/${orderNumber}`)
  //     - no matching delivery  -> "not-found"
  //     - request failed        -> "error"
  //     - success               -> "found", then map the response to TrackedDelivery
  // Set it to "loading", "error" or "not-found" to preview those screens.
  const trackState = "found" as TrackState;

  function trackOrder(number: string) {
    router.push(`/track-order/${encodeURIComponent(number)}`);
  }

  function retry() {
    // TODO: run the tracking request again
  }

  let content: React.ReactNode;

  if (!orderNumber) {
    content = <MissingOrder onTrack={trackOrder} />;
  } else if (trackState === "loading") {
    content = <TrackingSkeleton />;
  } else if (trackState === "error") {
    content = <TrackingError onRetry={retry} />;
  } else if (trackState === "not-found") {
    content = <OrderNotFound orderNumber={orderNumber} onTrack={trackOrder} />;
  } else {
    // Show the number from the URL with the rest of the mock record
    const delivery: TrackedDelivery = { ...mockTrackedDelivery, orderNumber };

    content = (
      <div className="space-y-5 sm:space-y-6">
        <OrderInfo delivery={delivery} />

        <section className="overflow-hidden rounded-2xl border border-black/10 bg-card shadow-sm">
          <TrackScene status={delivery.status} />
          <TrackStepper status={delivery.status} />
        </section>

        <div className="text-center">
          <Link
            href="/"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-secondary">
      {/* Focused header: logo only, no site navigation */}
      <header className="text-primary">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:max-w-5xl lg:px-8 xl:max-w-6xl">
          <div className="flex items-center justify-between py-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold transition hover:bg-white/25"
            >
              <IoArrowBack className="size-4" />
              Back to shop
            </Link>
          </div>
          <div className="pb-4 pt-3 text-center sm:pb-10 lg:pb-12">
            <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
              Track Your Order
            </h1>
            <p className="mt-2 text-sm text-secondary/80 sm:text-base">
              Stay updated on your delivery, every step of the way.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:max-w-5xl lg:px-8 lg:py-10 xl:max-w-6xl">
        {content}
      </div>
    </main>
  );
}
