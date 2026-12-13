"use client";

import AuthShell from "@/components/Auth/authshell";
import Button from "@/components/Auth/button";
import PasswordField from "@/components/Auth/passwordfield";
import SuccessIcon from "@/components/Auth/successpassIcon";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function SetNewPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tokenError, setTokenError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function validate() {
    const found: Record<string, string> = {};

    if (password.length < 8)
      found.password = "Password must be at least 8 characters.";
    // Password mismatch error
    if (confirmPassword !== password)
      found.confirmPassword = "Passwords do not match.";

    return found;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const found = validate();
    setErrors(found);
    setTokenError("");
    setSubmitError("");

    if (Object.keys(found).length > 0) return;

    if (!token) {
      setTokenError(
        "This reset link is invalid or has expired. Please request a new one.",
      );
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASEURL}/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, newPassword: password }),
        },
      );

      // Don't assume the body is JSON
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || `Reset failed (status ${res.status})`);
      }

      setResetDone(true); // only on real success
    } catch (err) {
      console.error("password reset error:", err);
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={resetDone ? "Password Reset Successful!" : "Create a New Password"}
      subtitle={
        resetDone
          ? "Your password has been successfully updated. You can now sign in to your Amaget account using your new password."
          : "Choose a strong new password for your account. Make sure it's something you haven't used before."
      }
    >
      {resetDone ? (
        <div className="fade-up space-y-6 py-4" role="status">
          <SuccessIcon />

          {/* Make sure "/login" matches your Sign In route */}
          <Button
            className="w-full"
            type="button"
            onClick={() => router.push("/login")}
          >
            Click here to Login
          </Button>
        </div>
      ) : (
        <form className="fade-up space-y-5" noValidate onSubmit={handleSubmit}>
          <PasswordField
            label="New Password"
            name="password"
            autoComplete="new-password"
            placeholder="Enter your new password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            error={errors.password}
          />
          <PasswordField
            label="Confirm New Password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            onChange={(e) => setConfirmPassword(e.target.value)}
            value={confirmPassword}
            error={errors.confirmPassword}
          />

          {/* Expired / invalid token error. Filled by setTokenError(...) */}
          {tokenError && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200"
            >
              {tokenError}
            </p>
          )}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Resetting password..." : "Reset Password"}
          </Button>

          {submitError && (
            <p role="alert" className="text-sm text-red-500">
              {submitError}
            </p>
          )}
        </form>
      )}
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary, otherwise `next build` can fail.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <SetNewPasswordForm />
    </Suspense>
  );
}
