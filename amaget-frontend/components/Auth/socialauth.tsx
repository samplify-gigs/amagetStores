"use client";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function SocialAuth({
  action,
}: {
  action: "Sign in" | "Sign up";
}) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const buttonWidth = Math.min(400, Math.max(200, width));

  async function handleSuccess(response: CredentialResponse) {
    setError("");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASEURL}/auth/google`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ credential: response.credential }),
        },
      );

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message || "Google sign-in failed");
      }

      router.push("/");
    } catch (err) {
      console.error("Google login error:", err);
      setError(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      );
    }
  }
  return (
    <div>
      <div className="flex items-center gap-4 text-sm text-foreground/60">
        <span className="h-px flex-1 bg-foreground/15" />
        <span>Or</span>
        <span className="h-px flex-1 bg-foreground/15" />
      </div>

      <div ref={wrapRef} className="mt-5 flex w-full justify-center">
        {width > 0 && (
          <GoogleLogin
            key={buttonWidth} // re-render the iframe when the width changes
            width={buttonWidth}
            text={action === "Sign up" ? "signup_with" : "signin_with"}
            shape="pill"
            size="large"
            theme="outline"
            onSuccess={handleSuccess}
            onError={() => setError("Google sign-in failed. Please try again.")}
          />
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
