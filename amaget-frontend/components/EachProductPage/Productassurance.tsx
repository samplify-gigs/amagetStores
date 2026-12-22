"use client";

import { useState, useId } from "react";
import { FaWhatsapp } from "react-icons/fa";
import {
  IoCarOutline,
  IoCartOutline,
  IoChevronDown,
  IoHeadsetOutline,
  IoRibbonOutline,
  IoShieldCheckmarkOutline,
  IoWarningOutline,
} from "react-icons/io5";

// Smoothly collapses/expands its content. Used to swap between the two states.
// When hidden it is also removed from keyboard focus (visibility: hidden after
// the 300ms collapse), so the hidden button can't be tabbed to.
const WHATSAPP_NUMBER = "+2349013502460";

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

export function NonStockNotice({ show }: { show: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  function openWhatsApp() {
    // Read the URL on click (not during render), so it is always the current
    // product page. origin + pathname drops tracking params like ?utm=...
    const productUrl = `${window.location.origin}${window.location.pathname}`;
    const message = `Hello, I would like to confirm the availability of this product before placing my order:\n${productUrl}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <Collapse show={show}>
      <section
        aria-label="Product availability notice"
        className={`mt-4 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white transition-shadow duration-300 ${
          expanded ? "shadow-md shadow-amber-100" : ""
        }`}
      >
        {/* Compact banner: the whole row is the tap target */}
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex min-h-16 w-full cursor-pointer items-center gap-3 p-4 text-left transition-colors hover:bg-amber-100/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-500"
        >
          {/* Icon with a slow, soft ping (disabled for reduced-motion users) */}
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <span
              aria-hidden="true"
              className="absolute inline-flex size-full rounded-full bg-amber-300/60 opacity-75 motion-safe:[animation:ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]"
            />
            <IoWarningOutline className="relative size-5" />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-gray-900">
              Please confirm availability
            </span>
            <span className="block text-xs text-gray-600 sm:text-sm">
              A quick precaution before you order
            </span>
          </span>

          <span className="hidden shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 sm:inline">
            {expanded ? "Hide details" : "Details"}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <IoChevronDown
              className={`size-4 transition-transform duration-300 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {/* Expanded content */}
        <Collapse show={expanded}>
          <div
            id={panelId}
            className="border-t border-amber-200/70 px-4 pb-4 pt-4"
          >
            <h3 className="text-base font-bold text-gray-900">
              Please Confirm Product Availability
            </h3>

            <div className="mt-2 space-y-3 text-sm leading-relaxed text-gray-600">
              <p>
                Some products are highly volatile in the market, and
                distributors may not always have them immediately available.
                This means a product could temporarily be unavailable in our
                store even though it is listed on our website.
              </p>
              <p>
                To avoid unnecessary refunds, delays, and inconvenience, we
                recommend confirming the availability of these products with our
                sales representatives before placing your order.
              </p>
              <p className="font-semibold text-gray-900">
                Our team will be happy to assist you immediately.
              </p>
            </div>

            <button
              type="button"
              onClick={openWhatsApp}
              className="mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#128C7E] px-4 py-2.5 text-center text-sm font-semibold leading-tight text-white shadow-sm transition hover:bg-[#0f766b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] active:scale-[0.99]"
            >
              <FaWhatsapp className="size-5 shrink-0" />
              Confirm Availability on WhatsApp
            </button>

            {/* Secondary: they can also just continue */}
            <div className="mt-4 rounded-xl border border-amber-100 bg-white/70 p-3.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <IoCartOutline className="size-4 shrink-0 text-amber-600" />
                Prefer to continue shopping?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                You can add the product to your cart and proceed to checkout. If
                availability confirmation is required, you will be directed to a
                dedicated assistance page where our sales representatives can
                help you through live chat or WhatsApp before completing your
                order.
              </p>
            </div>
          </div>
        </Collapse>
      </section>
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
