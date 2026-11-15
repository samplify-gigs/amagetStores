"use client";

import Button from "@/components/Auth/button";
import { Confetti, Svg } from "@/components/Auth/confetti";
import TextField from "@/components/Auth/textfield";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Status = "loading" | "success" | "error";
const COOLDOWN_SECONDS = 51 * 60;
const COOLDOWN_KEY = "resendCooldownEnd";

function secondsUntil(endsAt: number) {
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  console.log("token:", token);
  const [status, setStatus] = useState<Status>("loading");
  const [resending, setResending] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendError, setResendError] = useState("");

  const [secondsLeft, setSecondsLeft] = useState(0);

  const cooldownActive = secondsLeft > 0;
  const cooldownText = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const url = process.env.NEXT_PUBLIC_BASEURL;
  // Placeholder text for the countdown. 4) WHEN THE COUNTDOWN REACHES ZERO
  // (in your timer code), run:
  //   setCooldownActive(false);  // shows the Resend button again
  //   setResendSuccess(false);   // so the modal opens on the form again
  // and replace "51:00" with the live remaining time (mm:ss).

  const current: Status = token ? status : "error";

  useEffect(() => {
    if (!token) return;

    async function verifyEmail() {
      try {
        const res = await fetch(`${url}/auth/verify-email`, {
          method: "POST",
          headers: {
            "content-Type": "application/json",
          },
          body: JSON.stringify({ token: token }),
        });

        const data = await res.json();

        setStatus("success");

        console.log("data verify:", data.message);
      } catch (err) {
        setStatus("error");
        console.error("verify email error:", err);
      }
    }

    verifyEmail();
  }, [token]);

  useEffect(() => {
    const left = secondsUntil(Number(localStorage.getItem(COOLDOWN_KEY)));
    // Reading localStorage can only happen in the browser, so setting state here is correct.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (left > 0) setSecondsLeft(left);
  }, []);

  useEffect(() => {
    if (!cooldownActive) return;

    const id = setInterval(() => {
      const left = secondsUntil(Number(localStorage.getItem(COOLDOWN_KEY)));
      setSecondsLeft(left);

      if (left === 0) {
        // Countdown reached zero: the Resend button shows again
        localStorage.removeItem(COOLDOWN_KEY);
        setResendSuccess(false); // so the modal opens on the form again
      }
    }, 1000);

    return () => clearInterval(id); // stop the timer when the page closes
  }, [cooldownActive]);

  // Call this after a successful resend.
  function startCooldown() {
    localStorage.setItem(
      COOLDOWN_KEY,
      String(Date.now() + COOLDOWN_SECONDS * 1000),
    );
    setSecondsLeft(COOLDOWN_SECONDS);
  }

  function closeModal() {
    setModalOpen(false);
    setResendError("");
  }

  // Runs when the user submits the email form inside the modal.
  async function handleResend(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (resending) return; // ignore double submits
    setResending(true);
    setResendError("");

    try {
      const res = await fetch(`${url}/auth/resend-verification`, {
        method: "POST",
        headers: {
          "content-Type": "application/json",
        },
        body: JSON.stringify({ email: email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setResendSuccess(true);

      startCooldown();
    } catch (error) {
      console.error("resend email error:", error);
      setResendError(
        error instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : error instanceof Error && error.message
            ? error.message
            : "We couldn’t send the email. Please try again.",
      );
    } finally {
      setResending(false); 
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-md rounded-3xl  bg-card px-6 py-10 text-center shadow-sm sm:max-w-lg sm:px-12 sm:py-14 2xl:max-w-xl">
        <div aria-live="polite">
          {current === "loading" && (
            <>
              <div className="relative mx-auto grid size-24 place-items-center">
                <span className="absolute inset-0 animate-spin rounded-full border-4 border-primary/15 border-t-primary motion-reduce:animate-none" />
                <Svg className="size-9 text-primary">
                  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                </Svg>
              </div>
              <h1 className="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">
                Verifying your email...
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                This only takes a moment.
              </p>
            </>
          )}

          {current === "success" && (
            <>
              <div className="relative mx-auto h-44 w-64 sm:h-52 sm:w-80">
                <Confetti />
                <div className="absolute inset-0 grid place-items-center">
                  <span className="grid size-24 place-items-center rounded-3xl bg-primary/10 text-primary">
                    <Svg className="size-12">
                      <circle cx="12" cy="12" r="10" />
                      <path d="m9 12 2 2 4-4" />
                    </Svg>
                  </span>
                </div>
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Congratulations!
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                Welcome to Amaget! Your email has been successfully verified.
                You’re all set to access your account.
              </p>
            </>
          )}

          {current === "error" && (
            <>
              <span className="mx-auto grid size-20 place-items-center rounded-2xl bg-red-500/10 text-red-600 sm:size-24 dark:text-red-400">
                <Svg className="size-10 sm:size-12">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </Svg>
              </span>
              <h1 className="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">
                Verification Link Expired
              </h1>
              <p className="mt-3 text-base leading-7 text-foreground/70 sm:text-lg">
                This verification link is no longer valid. Please request a new
                verification email to activate your account.
              </p>

              {/* During the cooldown the button is replaced by the countdown */}
              {cooldownActive ? (
                <p className="mt-8 text-sm text-foreground/60">
                  You can request another email in{" "}
                  <span className="font-semibold tabular-nums text-foreground">
                    {cooldownText}
                  </span>
                </p>
              ) : (
                <Button
                  className="mt-8 w-full sm:w-auto"
                  onClick={() => setModalOpen(true)}
                >
                  Resend Verification Email
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Resend modal. Always rendered so it can fade in and out; hidden when closed. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resend-title"
        aria-hidden={!modalOpen}
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-200 motion-reduce:transition-none ${
          modalOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {/* Clicking the dark background closes the modal */}
        <div
          aria-hidden
          onClick={closeModal}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />

        <div
          className={`relative w-full max-w-md rounded-3xl bg-card px-6 py-8 text-center shadow-xl transition-all duration-200 motion-reduce:transition-none sm:max-w-lg sm:px-10 sm:py-10 ${
            modalOpen ? "translate-y-0 scale-100" : "translate-y-2 scale-95"
          }`}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={closeModal}
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-foreground/60 transition hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Svg className="size-5">
              <path d="M18 6 6 18M6 6l12 12" />
            </Svg>
          </button>

          {resendSuccess ? (
            <div aria-live="polite">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Svg className="size-8">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m9 12 2 2 4-4" />
                </Svg>
              </span>
              <p
                id="resend-title"
                className="mt-5 text-lg leading-7 font-semibold"
              >
                Verification email sent successfully! Please check your inbox
                for the new link.
              </p>
            </div>
          ) : (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Svg className="size-7">
                  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                </Svg>
              </span>
              <h2
                id="resend-title"
                className="mt-5 text-2xl font-semibold tracking-tight"
              >
                Resend Verification Email
              </h2>
              <p className="mt-2 text-base leading-7 text-foreground/70">
                Enter your email address and we’ll send you a new verification
                link.
              </p>

              <form
                className="mt-6 space-y-4 text-left"
                onSubmit={handleResend}
              >
                <TextField
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                {resendError && (
                  <p
                    role="alert"
                    className="text-sm text-red-600 dark:text-red-400"
                  >
                    {resendError}
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={resending}>
                  {resending && (
                    <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
                  )}
                  {resending ? "Sending..." : "Send Verification Email"}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
