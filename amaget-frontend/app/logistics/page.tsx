"use client";

import { useState } from "react";
import { IoClose, IoLogOutOutline, IoWarningOutline } from "react-icons/io5";
import { useAuth } from "@/components/Auth/context/AuthContext"; // your existing AuthContext path
import { DynamicIsland } from "@/components/logistics/noti-header";
import {
  DeliveryCard,
  DeliverySkeletons,
  EmptyPast,
  EmptyToday,
  LoadError,
  PastDeliveryRow,
  StatCard,
  statusOrder,
} from "@/components/logistics/delivery-ui";
import {
  mockNotifications,
  mockPastDeliveries,
  mockTodayDeliveries,
  type DeliveryStatus,
  type Delivery,
} from "@/db/logistics/mock";

type LoadState = "loading" | "error" | "ready";
type PastFilter = "all" | "delivered" | "not delivered";

const pastFilters: { id: PastFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "delivered", label: "Delivered" },
  { id: "not delivered", label: "Failed" },
];

function getGreeting(name: string) {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name} ☀️`;
  if (hour < 18) return `Back at it today, ${name}!`;
  return `Good evening, ${name}.`;
}

export default function LogisticsDashboardPage() {
  // Name comes from the existing AuthContext. No hardcoded name, no new context.
  const { user, isLoading } = useAuth();

  const [view, setView] = useState<"today" | "past">("today");
  const [deliveries, setDeliveries] = useState<Delivery[]>(mockTodayDeliveries);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [pastFilter, setPastFilter] = useState<PastFilter>("all");
  const [updateError, setUpdateError] = useState<string | null>(null);

  // TODO: derive this from your real fetch ("loading" -> "ready" or "error").
  // Set it to "loading" or "error" to preview those states.
  const loadState = "ready" as LoadState;

  const counts = statusOrder.map((status) => ({
    status,
    count: deliveries.filter((d) => d.status === status).length,
  }));
  const deliveredCount =
    counts.find((c) => c.status === "delivered")?.count ?? 0;
  const progress = deliveries.length
    ? Math.round((deliveredCount / deliveries.length) * 100)
    : 0;

  const pastList = mockPastDeliveries.filter(
    (d) => pastFilter === "all" || d.status === pastFilter,
  );

  // ---------------- Status update (the key action) ----------------
  function handleStatusChange(id: string, next: DeliveryStatus) {
    const previous = deliveries.find((d) => d.id === id)?.status;
    setUpdateError(null);

    // 1. Update the UI right away (optimistic update)
    setDeliveries((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: next } : d)),
    );

    // 2. TODO: save it to the database (make this function async), e.g.
    //   try {
    //     const res = await fetch(`${process.env.NEXT_PUBLIC_BASEURL}/your-endpoint/${id}`, {
    //       method: "PATCH",
    //       headers: { "Content-Type": "application/json" },
    //       credentials: "include",
    //       body: JSON.stringify({ status: next }), // must be the exact DB enum value
    //     });
    //     if (!res.ok) throw new Error(`HTTP ${res.status}`);
    //   } catch {
    //     // 3. Roll back and show the error banner
    //     setDeliveries((prev) => prev.map((d) => (d.id === id ? { ...d, status: previous! } : d)));
    //     setUpdateError("Couldn't update the delivery status. Please try again.");
    //   }
    void previous;
  }

  function handleLogout() {
    // TODO: call your logout endpoint, then refresh the auth context / redirect.
  }

  return (
    <main className="min-h-screen bg-secondary">
      <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        {/* ---------- Header: greeting + island + logout ---------- */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
          <div className="min-w-0">
            {isLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-8 w-64 rounded bg-black/10" />
                <div className="h-4 w-72 rounded bg-black/10" />
              </div>
            ) : (
              <div className="fade-up">
                <h1 className="text-2xl font-bold sm:text-3xl xl:text-4xl">
                  {getGreeting(user?.first_name ?? "there")}
                </h1>
                <p className="mt-1 text-sm text-foreground/60 sm:text-base">
                  Here&apos;s what&apos;s happening with your deliveries today.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 lg:shrink-0">
            <DynamicIsland
              notifications={notifications}
              onMarkAllRead={() =>
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, read: true })),
                )
              }
            />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-card px-3.5 text-sm font-semibold transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4"
            >
              <IoLogOutOutline className="size-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* ---------- Body: stats rail (right on lg) + deliveries ---------- */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Stats come first in the DOM: a compact row above the list on mobile/tablet,
              a sticky right-hand column on desktop */}
          <aside className="lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:self-start">
            <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-1">
              {counts.map(({ status, count }) => (
                <StatCard key={status} status={status} count={count} />
              ))}
            </div>

            <div className="mt-3 hidden rounded-2xl border border-black/10 bg-card p-4 shadow-sm lg:block">
              <div className="flex justify-between text-sm">
                <span className="font-semibold">Today&apos;s progress</span>
                <span className="text-foreground/60">
                  {deliveredCount}/{deliveries.length}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </aside>

          <section className="min-w-0 lg:col-start-1 lg:row-start-1">
            {/* Tabs */}
            <div
              role="tablist"
              className="inline-flex rounded-full border border-black/10 bg-card p-1 shadow-sm"
            >
              {[
                {
                  id: "today" as const,
                  label: `Today's deliveries (${deliveries.length})`,
                },
                { id: "past" as const, label: "Past deliveries" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={view === tab.id}
                  onClick={() => setView(tab.id)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    view === tab.id
                      ? "bg-primary text-secondary"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Error while updating a status */}
            {updateError && (
              <div
                role="alert"
                className="fade-up mt-4 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-50 p-3.5 text-sm text-red-800 dark:bg-red-950/30 dark:text-red-200"
              >
                <IoWarningOutline className="mt-0.5 size-5 shrink-0" />
                <p className="flex-1">{updateError}</p>
                <button
                  type="button"
                  onClick={() => setUpdateError(null)}
                  aria-label="Dismiss"
                  className="cursor-pointer rounded p-0.5 hover:bg-red-500/10"
                >
                  <IoClose className="size-5" />
                </button>
              </div>
            )}

            <div className="mt-5">
              {view === "today" ? (
                loadState === "loading" ? (
                  <DeliverySkeletons />
                ) : loadState === "error" ? (
                  // TODO: call your fetch again here
                  <LoadError onRetry={() => {}} />
                ) : deliveries.length === 0 ? (
                  <EmptyToday onViewPast={() => setView("past")} />
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
                    {deliveries.map((d) => (
                      <DeliveryCard
                        key={d.id}
                        delivery={d}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </div>
                )
              ) : (
                <>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {pastFilters.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPastFilter(f.id)}
                        aria-pressed={pastFilter === f.id}
                        className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                          pastFilter === f.id
                            ? "border-primary bg-primary text-secondary"
                            : "border-black/10 bg-card text-foreground/70 hover:bg-background"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* TODO: load past deliveries from your backend (add a status query if you filter server-side) */}
                  {pastList.length === 0 ? (
                    <EmptyPast filtered={pastFilter !== "all"} />
                  ) : (
                    <ul className="space-y-3">
                      {pastList.map((d) => (
                        <PastDeliveryRow key={d.id} delivery={d} />
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
