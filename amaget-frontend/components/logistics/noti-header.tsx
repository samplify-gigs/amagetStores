"use client";

import { useState } from "react";
import { IoChevronDown, IoNotificationsOutline } from "react-icons/io5";

export type AppNotification = {
  id: string;
  message: string;
  time: string;
  read: boolean;
};

// WebSockets (later): subscribe in a useEffect in the page and, on each
// incoming event, call
//   setNotifications((prev) => [incoming, ...prev]);
// The newest item is shown in the pill and animates in because its `key`
// changes. Nothing in this component needs to change.
export function DynamicIsland({
  notifications,
  onMarkAllRead,
}: {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
}) {
  const [open, setOpen] = useState(false);
  const latest = notifications[0];
  const unread = notifications.filter((n) => !n.read).length;

  return (
    // Fixed-height wrapper: the expanded island overlays the page instead of pushing it down
    <div className="relative h-11 min-w-0 flex-1 lg:w-[24rem] lg:flex-none">
      <div className="absolute inset-x-0 top-0 z-30 overflow-hidden rounded-[1.375rem] bg-neutral-950 text-white shadow-lg shadow-black/20">
        {/* Collapsed pill */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Notifications"
          className="flex h-11 w-full cursor-pointer items-center gap-3 pl-1.5 pr-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
        >
          <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10">
            <IoNotificationsOutline className="size-4" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-3">
                <span className="absolute inline-flex size-full rounded-full bg-primary opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-3 rounded-full bg-primary ring-2 ring-neutral-950" />
              </span>
            )}
          </span>

          {latest ? (
            // `key` changes with every new notification, so the text fades in again
            <span
              key={latest.id}
              className="fade-up min-w-0 flex-1 truncate text-sm"
            >
              {latest.message}
            </span>
          ) : (
            <span className="flex-1 text-sm text-white/60">
              No notifications
            </span>
          )}

          {unread > 0 && (
            <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold">
              {unread}
            </span>
          )}
          <IoChevronDown
            className={`size-4 shrink-0 text-white/60 transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Expanded list (collapses smoothly; invisible = skipped by keyboard when closed) */}
        <div
          aria-hidden={!open}
          className={`grid ${
            open
              ? "grid-rows-[1fr] opacity-100 [transition:grid-template-rows_300ms_ease-out,opacity_300ms_ease-out]"
              : "invisible grid-rows-[0fr] opacity-0 [transition:grid-template-rows_300ms_ease-out,opacity_300ms_ease-out,visibility_0s_linear_300ms]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <ul className="max-h-64 space-y-1 overflow-y-auto px-2 pb-2">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className="flex items-start gap-3 rounded-2xl px-3 py-2.5 hover:bg-white/5"
                >
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      n.read ? "bg-white/20" : "bg-primary"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">{n.message}</p>
                    <p className="mt-0.5 text-xs text-white/50">{n.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-white/10 px-4 py-2.5 text-right">
              <button
                type="button"
                onClick={onMarkAllRead}
                disabled={unread === 0}
                className="cursor-pointer text-xs font-semibold text-white/80 transition hover:text-white disabled:cursor-default disabled:opacity-40"
              >
                Mark all as read
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
