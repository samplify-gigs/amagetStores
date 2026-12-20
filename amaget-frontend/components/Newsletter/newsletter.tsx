"use client";

import { useState } from "react";
import { IoCheckmarkCircle } from "react-icons/io5";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");

    // TODO: send `email.trim()` to your newsletter endpoint here.
    // Show backend errors with setError("..."), and call setSubscribed(true)
    // only after the request succeeds (delete the line below then).
    setSubscribed(true);
  }

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="relative overflow-hidden bg-black/[0.03] px-4 py-6 sm:px-6 sm:py-16 lg:py-18 xl:py-20"
    >
      {/* Soft dot patterns, like the corners in the reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-4 top-6 size-24 bg-[radial-gradient(circle,currentColor_1.5px,transparent_1.5px)] bg-[length:14px_14px] text-primary/20 sm:size-32 lg:left-[8%] lg:size-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 bottom-6 size-24 bg-[radial-gradient(circle,currentColor_1.5px,transparent_1.5px)] bg-[length:14px_14px] text-primary/20 sm:size-32 lg:right-[8%] lg:size-40"
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium sm:text-base">Our Newsletter</p>

        <h2
          id="newsletter-heading"
          className="mt-2 text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl xl:text-5xl"
        >
          Subscribe to Our Newsletter to <br className="hidden sm:block" />
          Get <span className="text-primary">Updates on Our Latest Offers</span>
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm text-foreground/60 sm:text-base">
          Be the first to hear about new products and deals, straight to your
          inbox.
        </p>

        {subscribed ? (
          <div
            role="status"
            className="fade-up mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 rounded-full bg-card px-6 py-4 text-sm font-semibold shadow-sm"
          >
            <IoCheckmarkCircle className="size-5 text-green-600" />
            Thanks for subscribing! You&apos;re on the list.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-8 max-w-xl"
          >
            <div className="flex gap-2 sm:gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email Address"
                aria-invalid={!!error}
                className="h-12 min-w-0 flex-1 rounded-full border border-black/10 bg-card px-5 text-sm outline-none transition placeholder:text-foreground/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 sm:h-14"
              />
              <button
                type="submit"
                className="h-12 shrink-0 cursor-pointer rounded-full bg-primary px-6 text-sm font-semibold text-secondary shadow-md shadow-primary/25 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] sm:h-14 sm:px-9"
              >
                Subscribe
              </button>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-2 text-left text-sm text-red-600 sm:pl-5"
              >
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
