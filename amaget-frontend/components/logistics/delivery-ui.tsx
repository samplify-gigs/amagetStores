import type { IconType } from "react-icons";
import {
  IoAlertCircleOutline,
  IoBusinessOutline,
  IoCheckmarkCircleOutline,
  IoCheckmarkDoneOutline,
  IoChevronDown,
  IoCloseCircleOutline,
  IoHomeOutline,
  IoLocationOutline,
  IoNavigateOutline,
  IoSendOutline,
  IoSyncOutline,
  IoTimeOutline,
} from "react-icons/io5";
import type { Delivery, DeliveryStatus } from "../../db/logistics/mock";

/* ---------- Status config: DB value -> friendly label + colours ---------- */

export const statusOrder: DeliveryStatus[] = [
  "pending",
  "sent",
  "delivered",
  "not delivered",
];

export const statusConfig: Record<
  DeliveryStatus,
  {
    label: string;
    badge: string;
    dot: string;
    select: string;
    accent: string;
    icon: IconType;
  }
> = {
  pending: {
    label: "Pending",
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
    select:
      "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
    accent: "border-l-amber-500",
    icon: IoTimeOutline,
  },
  sent: {
    label: "Sent",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    dot: "bg-blue-500",
    select:
      "border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-200",
    accent: "border-l-blue-500",
    icon: IoSendOutline,
  },
  delivered: {
    label: "Delivered",
    badge:
      "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
    dot: "bg-green-500",
    select:
      "border-green-300 bg-green-50 text-green-800 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-200",
    accent: "border-l-green-500",
    icon: IoCheckmarkCircleOutline,
  },
  "not delivered": {
    label: "Failed", // friendly label for the DB value "not delivered"
    badge: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    dot: "bg-red-500",
    select:
      "border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200",
    accent: "border-l-red-500",
    icon: IoCloseCircleOutline,
  },
};

export function StatusBadge({ status }: { status: DeliveryStatus }) {
  const s = statusConfig[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-300 ${s.badge}`}
    >
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

/* ---------- The status control (native select = easy tap on phones) ---------- */

export function StatusSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: DeliveryStatus;
  onChange: (next: DeliveryStatus) => void;
}) {
  return (
    <div>
      <label
        htmlFor={`status-${id}`}
        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground/60"
      >
        <IoSyncOutline className="size-3.5" />
        Update status
      </label>
      <div className="relative">
        <select
          id={`status-${id}`}
          value={value}
          onChange={(e) => onChange(e.target.value as DeliveryStatus)}
          className={`h-12 w-full cursor-pointer appearance-none rounded-xl border-2 pl-4 pr-11 text-sm font-bold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-primary/30 ${statusConfig[value].select}`}
        >
          {statusOrder.map((s) => (
            <option key={s} value={s}>
              {statusConfig[s].label}
            </option>
          ))}
        </select>
        <IoChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 opacity-70" />
      </div>
    </div>
  );
}

/* ---------- Cards ---------- */

export function StatCard({
  status,
  count,
}: {
  status: DeliveryStatus;
  count: number;
}) {
  const s = statusConfig[status];
  const Icon = s.icon;
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl border border-black/10 bg-card p-2.5 text-center shadow-sm sm:flex-row sm:gap-3 sm:p-4 sm:text-left">
      <span
        className={`hidden size-10 shrink-0 items-center justify-center rounded-xl sm:flex ${s.badge}`}
      >
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-lg font-bold leading-tight sm:text-2xl">{count}</p>
        <p className="text-[11px] text-foreground/60 sm:text-xs">
          <span
            className={`mr-1 inline-block size-1.5 rounded-full sm:hidden ${s.dot}`}
          />
          {s.label}
        </p>
      </div>
    </div>
  );
}

export function DeliveryCard({
  delivery,
  onStatusChange,
}: {
  delivery: Delivery;
  onStatusChange: (id: string, next: DeliveryStatus) => void;
}) {
  const AddressIcon =
    delivery.addressType === "home" ? IoHomeOutline : IoBusinessOutline;
  return (
    <article className="fade-up flex flex-col rounded-2xl border border-black/10 bg-card p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground/50">
            {delivery.orderNumber}
          </p>
          <h3 className="mt-0.5 truncate text-base font-bold">
            {delivery.customerName}
          </h3>
        </div>
        <StatusBadge status={delivery.status} />
      </div>

      <ul className="mt-4 space-y-2.5 text-sm">
        <li className="flex items-start gap-2.5">
          <IoLocationOutline className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="text-foreground/80">{delivery.address}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <IoNavigateOutline className="size-4 shrink-0 text-primary" />
          <span className="text-foreground/80">{delivery.location}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <AddressIcon className="size-4 shrink-0 text-primary" />
          <span className="capitalize text-foreground/80">
            {delivery.addressType} address
          </span>
        </li>
      </ul>

      <div className="mt-auto pt-5">
        <div className="border-t border-black/10 pt-4">
          <StatusSelect
            id={delivery.id}
            value={delivery.status}
            onChange={(next) => onStatusChange(delivery.id, next)}
          />
        </div>
      </div>
    </article>
  );
}

export function PastDeliveryRow({ delivery }: { delivery: Delivery }) {
  const s = statusConfig[delivery.status];
  const Icon = s.icon;
  const date = new Date(delivery.date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <li
      className={`fade-up flex items-center gap-3 rounded-2xl border border-black/10 border-l-4 bg-card p-3.5 shadow-sm sm:gap-4 sm:p-4 ${s.accent}`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${s.badge}`}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold sm:text-base">
          {delivery.customerName}
        </p>
        <p className="truncate text-xs text-foreground/60">
          {delivery.orderNumber} · {delivery.location}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <StatusBadge status={delivery.status} />
        <span className="text-xs text-foreground/50">{date}</span>
      </div>
    </li>
  );
}

/* ---------- Loading / error / empty states ---------- */

export function DeliverySkeletons() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3"
      aria-busy="true"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-black/10 bg-card p-5"
        >
          <div className="flex justify-between">
            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-black/10" />
              <div className="h-4 w-36 rounded bg-black/10" />
            </div>
            <div className="h-6 w-20 rounded-full bg-black/10" />
          </div>
          <div className="mt-5 space-y-3">
            <div className="h-3 w-full rounded bg-black/10" />
            <div className="h-3 w-2/3 rounded bg-black/10" />
          </div>
          <div className="mt-6 h-12 rounded-xl bg-black/10" />
        </div>
      ))}
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="fade-up flex flex-col items-center rounded-2xl border border-red-500/20 bg-red-50 px-6 py-10 text-center dark:bg-red-500/5">
      <IoAlertCircleOutline className="size-10 text-red-500" />
      <h3 className="mt-3 text-base font-bold">
        We couldn&apos;t load your deliveries
      </h3>
      <p className="mt-1 text-sm text-foreground/60">
        Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 h-11 cursor-pointer rounded-full bg-primary px-6 text-sm font-semibold text-secondary transition hover:opacity-90 active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  );
}

export function EmptyToday({ onViewPast }: { onViewPast: () => void }) {
  return (
    <div className="fade-up flex flex-col items-center rounded-2xl border border-dashed border-black/15 bg-card px-6 py-12 text-center sm:py-16">
      <span className="flex size-20 items-center justify-center rounded-full bg-primary/10">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
          <IoCheckmarkDoneOutline className="size-7" />
        </span>
      </span>
      <h3 className="mt-5 text-lg font-bold sm:text-xl">
        You currently have no deliveries.
      </h3>
      <p className="mt-2 max-w-sm text-sm text-foreground/60">
        You&apos;re all caught up for now. Check your previous deliveries
        whenever you need to.
      </p>
      <button
        type="button"
        onClick={onViewPast}
        className="mt-6 h-12 w-full cursor-pointer rounded-full bg-primary px-8 text-sm font-semibold text-secondary shadow-md shadow-primary/25 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] sm:w-auto"
      >
        Check Past Deliveries
      </button>
    </div>
  );
}

export function EmptyPast({ filtered }: { filtered: boolean }) {
  return (
    <div className="fade-up rounded-2xl border border-dashed border-black/15 bg-card px-6 py-12 text-center">
      <p className="font-bold">No past deliveries</p>
      <p className="mt-1 text-sm text-foreground/60">
        {filtered
          ? "Nothing matches this filter."
          : "Completed deliveries will show up here."}
      </p>
    </div>
  );
}
