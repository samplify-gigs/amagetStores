"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import {
  IoAlertCircleOutline,
  IoRefresh,
  IoSearchOutline,
} from "react-icons/io5";

const tones = {
  primary: "bg-primary/10 text-primary ring-primary/5",
  amber:
    "bg-amber-100 text-amber-600 ring-amber-50 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/10",
  red: "bg-red-100 text-red-600 ring-red-50 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/10",
};

function StateCard({
  icon: Icon,
  tone,
  title,
  text,
  children,
}: {
  icon: IconType;
  tone: keyof typeof tones;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="fade-up mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-black/10 bg-card px-6 py-10 text-center shadow-sm sm:py-14">
      <span
        className={`flex size-16 items-center justify-center rounded-full ring-8 ${tones[tone]}`}
      >
        <Icon className="size-8" />
      </span>
      <h2 className="mt-5 text-xl font-bold sm:text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-foreground/60 sm:text-base">{text}</p>
      {children}
    </div>
  );
}

function LookupForm({
  onTrack,
  defaultValue = "",
}: {
  onTrack: (orderNumber: string) => void;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <form
      className="mt-6 flex w-full flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onTrack(value.trim());
      }}
    >
      <label htmlFor="order-number" className="sr-only">
        Order number
      </label>
      <input
        id="order-number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. AMG-20261220-001"
        className="h-12 min-w-0 flex-1 rounded-xl border border-black/20 bg-card px-4 text-sm outline-none transition placeholder:text-foreground/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="h-12 cursor-pointer rounded-full bg-primary px-7 text-sm font-semibold text-secondary transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Track Order
      </button>
    </form>
  );
}

/* A. No order number in the URL */
export function MissingOrder({
  onTrack,
}: {
  onTrack: (orderNumber: string) => void;
}) {
  return (
    <StateCard
      icon={IoSearchOutline}
      tone="primary"
      title="Order number required"
      text="Please enter a valid order number to track your delivery."
    >
      <LookupForm onTrack={onTrack} />
    </StateCard>
  );
}

/* B. Backend found no matching delivery */
export function OrderNotFound({
  orderNumber,
  onTrack,
}: {
  orderNumber: string;
  onTrack: (orderNumber: string) => void;
}) {
  return (
    <StateCard
      icon={IoAlertCircleOutline}
      tone="amber"
      title="Order not found"
      text="We couldn't find a delivery associated with this order number. Please check the number and try again."
    >
      {/* Pre-filled so a small typo is easy to fix */}
      <LookupForm onTrack={onTrack} defaultValue={orderNumber} />
    </StateCard>
  );
}

/* D. The request failed */
export function TrackingError({ onRetry }: { onRetry: () => void }) {
  return (
    <StateCard
      icon={IoAlertCircleOutline}
      tone="red"
      title="Unable to load tracking information"
      text="Something went wrong while retrieving your delivery details. Please try again."
    >
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 flex h-12 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-secondary transition hover:opacity-90 active:scale-[0.98]"
      >
        <IoRefresh className="size-4" />
        Try again
      </button>
    </StateCard>
  );
}

/* C. Loading */
export function TrackingSkeleton() {
  return (
    <div
      className="space-y-5 sm:space-y-6"
      aria-busy="true"
      aria-label="Loading tracking information"
    >
      <div className="animate-pulse rounded-2xl border border-black/10 bg-card p-5 sm:p-6">
        <div className="flex justify-between">
          <div className="space-y-2">
            <div className="h-3 w-24 rounded bg-black/10" />
            <div className="h-7 w-56 rounded bg-black/10" />
          </div>
          <div className="h-8 w-28 rounded-full bg-black/10" />
        </div>
        <div className="mt-5 grid gap-4 border-t border-black/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="size-9 rounded-full bg-black/10" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-16 rounded bg-black/10" />
                <div className="h-4 w-full rounded bg-black/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="animate-pulse rounded-2xl border border-black/10 bg-card p-6">
        <div className="mx-auto h-24 max-w-2xl rounded-xl bg-black/10 sm:h-28" />
        <div className="mx-auto mt-5 h-6 w-40 rounded bg-black/10" />
        <div className="mx-auto mt-6 hidden max-w-xl grid-cols-3 gap-6 md:grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <div className="size-12 rounded-full bg-black/10" />
              <div className="h-3 w-20 rounded bg-black/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
