"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { Loader2, MailCheck, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

// ─────────────────────────────────────────────────────────────────────────────
// Form Schema
// ─────────────────────────────────────────────────────────────────────────────

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Forgot Password Page Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Forgot Password Page
 *
 * Allows a user to request a password reset email for their email/password account.
 *
 * Flow:
 *  1. User enters their registered email address and submits the form.
 *  2. `resetPassword(email)` calls Firebase's `sendPasswordResetEmail()`.
 *  3. Firebase sends a secure, time-limited reset link to the email address.
 *  4. The UI switches to a "check your inbox" confirmation screen.
 *  5. User clicks the link in their email → Firebase's reset flow handles the rest.
 *
 * Security notes:
 *  - Firebase always returns success even if the email is not registered.
 *    This prevents user enumeration attacks (attackers cannot probe which emails exist).
 *  - This page is only relevant for email/password users — Google sign-in users
 *    manage their password through their Google account settings.
 *  - No backend endpoint is required; Firebase manages the entire reset flow.
 */
export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Controls the post-submission confirmation screen.
   * Stores the email the reset link was sent to so we can display it to the user.
   * Null = show the form; string = show the confirmation screen.
   */
  const [emailSentTo, setEmailSentTo] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Handler
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Submits the password reset request to Firebase.
   *
   * Note: Firebase returns success regardless of whether the email exists in
   * the system — this is a security feature to prevent user enumeration.
   * We always switch to the confirmation screen after a successful API call.
   */
  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      await resetPassword(data.email);

      // Show confirmation screen regardless — Firebase's enumeration protection
      // means we cannot and should not reveal whether the email exists.
      setEmailSentTo(data.email);
    } catch (error) {
      console.error("[ForgotPasswordPage] Reset password error:", error);

      // Map Firebase errors to friendly messages
      const message = getFirebaseErrorMessage(error.code);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render — Confirmation Screen (after email sent)
  // ─────────────────────────────────────────────────────────────────────────

  if (emailSentTo) {
    return (
      <div className="flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 py-16">
        <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden border border-neutral-100 dark:border-neutral-800">
          <div className="p-8 text-center">
            {/* Icon */}
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 dark:bg-green-950/50">
              <MailCheck className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>

            {/* Heading */}
            <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
              Check your inbox
            </h2>

            {/* Description */}
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              If an account exists for{" "}
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                {emailSentTo}
              </span>
              , we&apos;ve sent a password reset link. Click the link in the email
              to choose a new password.
            </p>

            {/* Security note */}
            <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">
              Didn&apos;t receive it? Check your spam folder. The link expires in 1 hour.
            </p>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              {/* Re-send option — just resets the state so user can try again */}
              <button
                onClick={() => setEmailSentTo(null)}
                className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 underline underline-offset-2 transition-colors"
              >
                Try a different email address
              </button>
            </div>

            {/* Back to login */}
            <Link href="/login" className="mt-6 block">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render — Reset Request Form
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 py-16">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden border border-neutral-100 dark:border-neutral-800">
        <div className="p-8">
          {/* ─── Header ─── */}
          <div className="text-center mb-8">
            {/* Icon */}
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
              <MailCheck className="h-7 w-7 text-neutral-600 dark:text-neutral-400" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              Forgot your password?
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
              Enter the email address associated with your account and we&apos;ll
              send you a link to reset your password.
            </p>
          </div>

          {/* ─── Form ─── */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                autoComplete="email"
                {...register("email")}
                className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Reset Link
            </Button>
          </form>

          {/* ─── Back to Login ─── */}
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </div>

          {/* ─── Google account note ─── */}
          <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center leading-relaxed">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                Signed up with Google?
              </span>{" "}
              Password reset is not available for Google accounts. Manage your
              password at{" "}
              <a
                href="https://myaccount.google.com/security"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
              >
                myaccount.google.com
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps Firebase Auth error codes to user-friendly messages.
 * Note: `auth/user-not-found` is intentionally NOT mapped — Firebase normally
 * suppresses this error for enumeration protection. If it does surface, we
 * treat it as a generic failure.
 *
 * @param {string} code - Firebase error code
 * @returns {string} User-friendly error message
 */
function getFirebaseErrorMessage(code) {
  const messages = {
    "auth/invalid-email": "The email address is not valid.",
    "auth/too-many-requests":
      "Too many requests. Please wait a few minutes before trying again.",
    "auth/network-request-failed":
      "Network error. Please check your connection and try again.",
  };
  return messages[code] || "Something went wrong. Please try again.";
}
