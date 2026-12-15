"use client";

import {
  IoCarOutline,
  IoChevronForward,
  IoHeadsetOutline,
  IoHelpCircleOutline,
  IoRibbonOutline,
  IoShieldCheckmarkOutline,
  IoWarningOutline,
} from "react-icons/io5";

// Smoothly collapses/expands its content. Used to swap between the two states.
// When hidden it is also removed from keyboard focus (visibility: hidden after
// the 300ms collapse), so the hidden button can't be tabbed to.
function Collapse({
  show,
  children,
}: {
  show: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden={!show}
      className={`grid ${
        show
          ? "grid-rows-[1fr] opacity-100 [transition:grid-template-rows_300ms_ease-out,opacity_300ms_ease-out]"
          : "invisible grid-rows-[0fr] opacity-0 [transition:grid-template-rows_300ms_ease-out,opacity_300ms_ease-out,visibility_0s_linear_300ms]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/* ---------------- Non-stock notice ---------------- */

export function NonStockNotice({
  show,
  onLearnMore,
}: {
  show: boolean;
  // TODO: open your "What does this mean?" modal / WhatsApp link here
  onLearnMore?: () => void;
}) {
  return (
    <Collapse show={show}>
      <div
        role="note"
        className="mt-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4"
      >
        <div className="flex items-start gap-3">
          {/* Icon with a slow, soft ping (disabled for reduced-motion users) */}
          <span className="relative mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <span
              aria-hidden="true"
              className="absolute inline-flex size-full rounded-full bg-amber-300/60 opacity-75 motion-safe:[animation:ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]"
            />
            <IoWarningOutline className="relative size-5" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-gray-900">
                Availability may change
              </p>
              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Notice
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              This product&apos;s availability is volatile. Please confirm
              availability before placing your order.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLearnMore}
          className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 text-sm font-semibold text-white transition hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 active:scale-[0.99]"
        >
          <IoHelpCircleOutline className="size-5" />
          What does this mean?
          <IoChevronForward className="size-4 opacity-70" />
        </button>
      </div>
    </Collapse>
  );
}

/* ---------------- Trust indicators (normal stock) ---------------- */

const trustItems = [
  {
    icon: IoShieldCheckmarkOutline,
    title: "Secure Payments",
    text: "Safe and reliable payment options.",
  },
  {
    icon: IoRibbonOutline,
    title: "Genuine Products",
    text: "Shop with confidence.",
  },
  {
    icon: IoCarOutline,
    title: "Reliable Delivery",
    text: "Convenient delivery options.",
  },
  {
    icon: IoHeadsetOutline,
    title: "Customer Support",
    text: "We're here to help.",
  },
];

export function TrustIndicators({ show }: { show: boolean }) {
  return (
    <Collapse show={show}>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-gray-100 pt-6">
        {trustItems.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">{title}</p>
              <p className="mt-0.5 text-xs leading-snug text-gray-500">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Collapse>
  );
}
