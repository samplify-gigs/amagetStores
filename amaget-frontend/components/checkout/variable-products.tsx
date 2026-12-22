"use client";

import { FaWhatsapp } from "react-icons/fa";
import {
  IoArrowForward,
  IoCheckmarkDoneOutline,
  IoHeadsetOutline,
  IoHeartOutline,
} from "react-icons/io5";

// Reuses animation classes already in globals.css:
// success-ring / success-pop / success-check (checkmark), fade-up, sale-blob.

const info = [
  {
    icon: IoCheckmarkDoneOutline,
    title: "Availability confirmation",
    text: "Some products in your order require us to confirm availability first.",
  },
  {
    icon: IoHeadsetOutline,
    title: "An Amaget agent will assist you",
    text: "Our team will attend to you and help confirm product availability before completing your order.",
  },
];

export function VariableProductConfirmation({
  onComplete,
}: {
  // TODO: connect your agent / WhatsApp / next-step logic (passed from the page)
  onComplete: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8 xl:max-w-6xl">
      {/* One card, two connected sections: stacked on mobile, side by side on lg */}
      <div className="fade-up overflow-hidden rounded-2xl border border-border/15 bg-card shadow-sm lg:grid lg:grid-cols-[1.15fr_1fr]">
        {/* ---------- Section 1: confirmation ---------- */}
        <div className="relative flex flex-col items-center overflow-hidden px-6 py-8 text-center sm:px-10 sm:py-12 lg:py-16">
          {/* Soft, slow-drifting brand glows behind the content */}
          <div
            aria-hidden="true"
            className="sale-blob pointer-events-none absolute -left-16 -top-20 size-64 rounded-full bg-[radial-gradient(circle,rgb(from_var(--color-primary)_r_g_b/0.18),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="sale-blob pointer-events-none absolute -bottom-24 -right-12 size-60 rounded-full bg-[radial-gradient(circle,rgb(from_var(--color-primary)_r_g_b/0.12),transparent_65%)] [animation-delay:-4s]"
          />

          {/* Animated checkmark */}
          <div className="relative flex size-24 items-center justify-center">
            <span
              aria-hidden="true"
              className="success-ring absolute inset-2 rounded-full bg-primary/25"
            />
            <div className="success-pop relative flex size-20 items-center justify-center rounded-full bg-primary/10 ring-8 ring-primary/5">
              <svg
                viewBox="0 0 24 24"
                className="size-10 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path
                  className="success-check"
                  pathLength={1}
                  d="M6 12.5l4 4L18 8"
                />
              </svg>
            </div>
          </div>

          <h2 className="relative mt-6 max-w-md text-xl font-bold text-foreground sm:text-2xl lg:text-3xl">
            Your Checkout Includes a Variable Product!
          </h2>
          <p className="relative mt-3 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
            Some products in your order require availability confirmation.
            Please click below to complete your checkout, and our agents will
            assist you with the process.
          </p>

          <button
            type="button"
            onClick={onComplete}
            className="group relative mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-secondary shadow-md shadow-primary/25 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] sm:w-auto"
          >
            {" "}
            <FaWhatsapp className="size-5" />
            Click Here to Complete Checkout
            <IoArrowForward className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* ---------- Section 2: additional information ---------- */}
        <div className="border-t border-border/15 bg-background px-6 py-8 sm:px-10 sm:py-10 lg:border-l lg:border-t-0 lg:py-16">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/50">
            What happens next
          </h3>

          <ul className="mt-5 space-y-5">
            {info.map(({ icon: Icon, title, text }, i) => (
              <li
                key={title}
                className="fade-up flex items-start gap-3"
                style={{ animationDelay: `${200 + i * 120}ms` }}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-foreground/60">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div
            className="fade-up mt-6 flex items-center gap-3 rounded-xl border border-border/15 bg-card p-4"
            style={{ animationDelay: "450ms" }}
          >
            <IoHeartOutline className="size-5 shrink-0 text-primary" />
            <p className="text-sm text-foreground/70">
              Our team will attend to you. Thank you for shopping with us!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
