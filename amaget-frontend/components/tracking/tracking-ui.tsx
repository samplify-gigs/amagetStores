"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import {
  IoBusinessOutline,
  IoCheckmark,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoCopyOutline,
  IoCubeOutline,
  IoHome,
  IoHomeOutline,
  IoLocationOutline,
  IoNavigateOutline,
  IoPersonOutline,
  IoWarning,
} from "react-icons/io5";
import { MdDeliveryDining } from "react-icons/md";
import type {
  Delivery,
  DeliveryStatus,
} from "@/components/Logistics/mock-deliveries";

// Only the fields the tracking page needs, taken from the same delivery type
// as the logistics dashboard. No new status values are introduced.
export type TrackedDelivery = Pick<
  Delivery,
  | "orderNumber"
  | "customerName"
  | "address"
  | "location"
  | "addressType"
  | "status"
>;

/* ---------- Database status -> tracking display ---------- */

type Look = {
  title: string;
  message: string;
  icon: IconType;
  text: string;
  solid: string;
  ring: string;
  tint: string;
  badge: string;
  from: number; // vehicle start position (% of the road)
  to: number; // vehicle final position (% of the road)
};

export const look: Record<DeliveryStatus, Look> = {
  pending: {
    title: "Pending",
    message: "Your order is being prepared for delivery.",
    icon: IoCubeOutline,
    text: "text-amber-600 dark:text-amber-400",
    solid: "bg-amber-500",
    ring: "ring-amber-200 dark:ring-amber-500/30",
    tint: "from-amber-50 dark:from-amber-500/10",
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    from: 4,
    to: 4,
  },
  sent: {
    title: "On the way",
    message: "Your order is on its way to you.",
    icon: MdDeliveryDining,
    text: "text-blue-600 dark:text-blue-400",
    solid: "bg-blue-500",
    ring: "ring-blue-200 dark:ring-blue-500/30",
    tint: "from-blue-50 dark:from-blue-500/10",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    from: 4,
    to: 55,
  },
  delivered: {
    title: "Delivered",
    message: "Your order has been successfully delivered.",
    icon: IoCheckmarkCircle,
    text: "text-green-600 dark:text-green-400",
    solid: "bg-green-500",
    ring: "ring-green-200 dark:ring-green-500/30",
    tint: "from-green-50 dark:from-green-500/10",
    badge:
      "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
    from: 55,
    to: 88,
  },
  "not delivered": {
    title: "Delivery unsuccessful",
    message: "We couldn't complete your delivery.",
    icon: IoCloseCircle,
    text: "text-red-600 dark:text-red-400",
    solid: "bg-red-500",
    ring: "ring-red-200 dark:ring-red-500/30",
    tint: "from-red-50 dark:from-red-500/10",
    badge: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    from: 4,
    to: 55,
  },
};

export function TrackingBadge({ status }: { status: DeliveryStatus }) {
  const l = look[status];
  const Icon = l.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors duration-500 ${l.badge}`}
    >
      <Icon className="size-4" />
      {l.title}
    </span>
  );
}

/* ---------- Order information ---------- */

export function OrderInfo({ delivery }: { delivery: TrackedDelivery }) {
  const [copied, setCopied] = useState(false);

  async function copyOrderNumber() {
    try {
      await navigator.clipboard.writeText(delivery.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked by the browser: nothing to do
    }
  }

  const rows = [
    { icon: IoPersonOutline, label: "Customer", value: delivery.customerName },
    {
      icon: IoLocationOutline,
      label: "Delivery address",
      value: delivery.address,
    },
    {
      icon: IoNavigateOutline,
      label: "Delivery location",
      value: delivery.location,
    },
    {
      icon: delivery.addressType === "home" ? IoHomeOutline : IoBusinessOutline,
      label: "Address type",
      value: delivery.addressType === "home" ? "Home" : "Office",
    },
  ];

  return (
    <section className="rounded-2xl border border-black/10 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
            Order number
          </p>
          <div className="mt-1 flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {delivery.orderNumber}
            </h2>
            <button
              type="button"
              onClick={copyOrderNumber}
              aria-label="Copy order number"
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/10 text-foreground/60 transition hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              {copied ? (
                <IoCheckmark className="size-4 text-green-600" />
              ) : (
                <IoCopyOutline className="size-4" />
              )}
            </button>
            <span role="status" className="text-xs font-medium text-green-600">
              {copied ? "Copied" : ""}
            </span>
          </div>
        </div>
        <TrackingBadge status={delivery.status} />
      </div>

      <dl className="mt-5 grid gap-4 border-t border-black/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs text-foreground/50">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Animated delivery scene (changes with the status) ---------- */

export function TrackScene({ status }: { status: DeliveryStatus }) {
  const l = look[status];
  const pending = status === "pending";
  const sent = status === "sent";
  const delivered = status === "delivered";
  const failed = status === "not delivered";

  return (
    <div
      className={`bg-gradient-to-b ${l.tint} to-transparent px-4 pb-6 pt-8 text-center sm:px-8 sm:pt-10`}
    >
      <div className="mx-auto flex max-w-2xl items-end gap-3 sm:gap-4">
        {/* Start: package waiting to be dispatched */}
        <span
          className={`relative flex size-10 shrink-0 items-center justify-center rounded-full bg-card shadow-sm ring-4 sm:size-12 ${pending ? `${l.ring} ${l.text}` : "text-foreground/50 ring-black/5"}`}
        >
          {pending && (
            <span
              aria-hidden="true"
              className={`absolute inset-0 rounded-full ${l.solid} opacity-30 motion-safe:animate-ping`}
            />
          )}
          <IoCubeOutline className="relative size-5 sm:size-6" />
        </span>

        {/* Road + vehicle. Vehicle position is a % of the road's width */}
        <div className="relative h-24 flex-1 sm:h-28">
          <div
            aria-hidden="true"
            className={`track-road absolute inset-x-0 bottom-5 h-[3px] sm:bottom-6 ${l.text} ${sent ? "track-road-move" : ""} ${failed ? "opacity-50" : ""}`}
          />
          <div
            className="track-vehicle absolute bottom-[23px] -translate-x-1/2 sm:bottom-[27px]"
            style={
              {
                "--from": `${l.from}%`,
                "--to": `${l.to}%`,
              } as React.CSSProperties
            }
          >
            <div className={`relative ${sent ? "track-bob" : ""}`}>
              <MdDeliveryDining className={`size-12 sm:size-16 ${l.text}`} />
              {failed && (
                <span className="track-shake absolute -right-1 -top-3 flex size-6 items-center justify-center rounded-full bg-red-500 text-white shadow">
                  <IoWarning className="size-4" />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Destination */}
        <span
          className={`relative flex size-10 shrink-0 items-center justify-center rounded-full shadow-sm ring-4 transition-colors duration-700 sm:size-12 ${
            delivered
              ? "bg-green-500 text-white ring-green-200 dark:ring-green-500/30"
              : "bg-card text-foreground/40 ring-black/5"
          } ${failed ? "opacity-60" : ""}`}
        >
          <IoHome className="size-5 sm:size-6" />
          {delivered && (
            <span
              className="success-pop absolute -right-1 -top-2 flex size-5 items-center justify-center rounded-full bg-white text-green-600 shadow"
              style={{ animationDelay: "1.6s" }}
            >
              <IoCheckmarkCircle className="size-5" />
            </span>
          )}
        </span>
      </div>

      {/* key = status, so the text fades in again whenever the status changes */}
      <div key={status} className="mt-5">
        <h2 className={`fade-up text-xl font-bold sm:text-2xl ${l.text}`}>
          {l.title}
        </h2>
        <p className="fade-up mx-auto mt-1 max-w-md text-sm text-foreground/60 sm:text-base">
          {l.message}
        </p>
      </div>
    </div>
  );
}

/* ---------- Stepper: horizontal on md+, vertical on mobile ---------- */

type StepState = "done" | "active" | "upcoming" | "failed";

function StepNode({
  statusKey,
  icon: Icon,
  state,
  size,
  iconSize,
}: {
  statusKey: DeliveryStatus;
  icon: IconType;
  state: StepState;
  size: string;
  iconSize: string;
}) {
  const p = look[statusKey];
  return (
    <span
      className={`relative z-10 flex shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${size} ${
        state === "upcoming"
          ? "bg-black/5 text-foreground/30 dark:bg-white/10"
          : `${p.solid} text-white`
      } ${state === "active" ? `ring-4 ${p.ring}` : ""}`}
    >
      {state === "active" && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full ${p.solid} opacity-40 motion-safe:animate-ping`}
        />
      )}
      <Icon className={`relative ${iconSize}`} />
    </span>
  );
}

export function TrackStepper({ status }: { status: DeliveryStatus }) {
  const failed = status === "not delivered";

  // The 3rd step becomes a red "unsuccessful" step instead of "Delivered" when it failed.
  const steps: { key: DeliveryStatus; label: string; icon: IconType }[] = [
    { key: "pending", label: "Pending", icon: IoCubeOutline },
    { key: "sent", label: "On the way", icon: MdDeliveryDining },
    failed
      ? {
          key: "not delivered",
          label: "Delivery unsuccessful",
          icon: IoCloseCircle,
        }
      : { key: "delivered", label: "Delivered", icon: IoCheckmarkCircle },
  ];

  // Furthest step reached (a failed delivery was last "sent")
  const reached = status === "pending" ? 0 : status === "delivered" ? 2 : 1;
  const fill = (reached / 2) * 100;

  function stateOf(i: number): StepState {
    if (failed) return i < 2 ? "done" : "failed";
    if (status === "delivered") return "done";
    if (i < reached) return "done";
    if (i === reached) return "active";
    return "upcoming";
  }

  const labelClass = (st: StepState, key: DeliveryStatus) =>
    st === "upcoming"
      ? "text-foreground/40"
      : st === "failed"
        ? look[key].text
        : "text-foreground";
  const subtitle = (st: StepState) =>
    st === "active"
      ? "Current status"
      : st === "failed"
        ? "Needs attention"
        : null;

  return (
    <div className="px-5 pb-8 pt-6 sm:px-8 lg:px-12">
      {/* Horizontal (md and up) */}
      <ol className="relative hidden grid-cols-3 md:grid">
        <div
          aria-hidden="true"
          className="absolute left-[16.667%] right-[16.667%] top-6 h-1 -translate-y-1/2 rounded-full bg-black/10 dark:bg-white/10"
        >
          {/* key replays the fill animation when the status changes */}
          <div
            key={status}
            className={`track-fill h-full rounded-full ${look[steps[reached].key].solid}`}
            style={{ "--w": `${fill}%` } as React.CSSProperties}
          />
          {failed && (
            <div className="absolute inset-y-0 left-1/2 right-0 rounded-full bg-red-200 dark:bg-red-500/30" />
          )}
        </div>

        {steps.map((s, i) => {
          const st = stateOf(i);
          const sub = subtitle(st);
          return (
            <li key={s.key} className="flex flex-col items-center text-center">
              <StepNode
                statusKey={s.key}
                icon={s.icon}
                state={st}
                size="size-12"
                iconSize="size-6"
              />
              <p
                className={`mt-3 text-sm font-semibold ${labelClass(st, s.key)}`}
              >
                {s.label}
              </p>
              {sub && (
                <p className={`mt-0.5 text-xs ${look[s.key].text}`}>{sub}</p>
              )}
            </li>
          );
        })}
      </ol>

      {/* Vertical (mobile) */}
      <ol className="md:hidden">
        {steps.map((s, i) => {
          const st = stateOf(i);
          const sub = subtitle(st);
          const last = i === steps.length - 1;
          const filled = i < reached;
          const redSegment = failed && i === 1;
          return (
            <li key={s.key} className="flex gap-4">
              <div className="flex flex-col items-center">
                <StepNode
                  statusKey={s.key}
                  icon={s.icon}
                  state={st}
                  size="size-10"
                  iconSize="size-5"
                />
                {!last && (
                  <span
                    aria-hidden="true"
                    className={`my-1 min-h-8 w-1 flex-1 rounded-full transition-colors duration-700 ${
                      filled
                        ? look[s.key].solid
                        : redSegment
                          ? "bg-red-200 dark:bg-red-500/30"
                          : "bg-black/10 dark:bg-white/10"
                    }`}
                  />
                )}
              </div>
              <div className={`pt-2 ${last ? "" : "pb-5"}`}>
                <p className={`text-sm font-semibold ${labelClass(st, s.key)}`}>
                  {s.label}
                </p>
                {sub && (
                  <p className={`mt-0.5 text-xs ${look[s.key].text}`}>{sub}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
