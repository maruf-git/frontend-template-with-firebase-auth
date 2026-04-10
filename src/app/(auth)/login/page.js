"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendEmailVerification, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { Loader2, MailCheck } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

// ─────────────────────────────────────────────────────────────────────────────
// Form Schema
// ─────────────────────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Login Page Component
// ─────────────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * `unverifiedUser` holds a temporary reference to a Firebase user who signed in
   * successfully but has not yet confirmed their email. We use this to offer a
   * "Resend verification email" button without requiring them to type credentials again.
   */
  const [unverifiedUser, setUnverifiedUser] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Handlers
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Handles email/password login.
   * After Firebase authenticates the user, we check `emailVerified`.
   * — If verified:   the AuthContext observer will handle syncing and state update.
   * — If unverified: we sign them out immediately and show an error with resend option.
   */
  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      setUnverifiedUser(null); // Clear any previous unverified state

      const credential = await login(data.email, data.password);
      const firebaseUser = credential.user;

      if (!firebaseUser.emailVerified) {
        // Store user reference so we can send a fresh verification email on demand
        setUnverifiedUser(firebaseUser);

        // Sign the user out immediately — they must not gain access
        await signOut(auth);

        toast.error("Please verify your email before logging in.");
        return;
      }

      // Email is verified — AuthContext observer will take over from here
      toast.success("Welcome back!");
      router.push("/");
    } catch (error) {
      console.error("[LoginPage] Login error:", error);
      // Map Firebase error codes to user-friendly messages
      const message = getFirebaseErrorMessage(error.code);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles Google OAuth sign-in.
   * Google accounts are inherently verified (emailVerified = true) — no additional
   * check is needed. AuthContext handles backend sync automatically.
   */
  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setUnverifiedUser(null);
      await loginWithGoogle();
      toast.success("Welcome!");
      router.push("/");
    } catch (error) {
      console.error("[LoginPage] Google login error:", error);
      // User dismissed the popup — not a real error
      if (error.code === "auth/popup-closed-by-user") return;
      toast.error(error.message || "Failed to sign in with Google.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Resends the verification email to the `unverifiedUser`.
   * Firebase rate-limits this so we inform the user gracefully on errors.
   */
  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    try {
      setIsLoading(true);
      await sendEmailVerification(unverifiedUser);
      toast.success("Verification email sent! Please check your inbox.");
    } catch (error) {
      console.error("[LoginPage] Resend verification error:", error);
      if (error.code === "auth/too-many-requests") {
        toast.error("Too many requests. Please wait a few minutes and try again.");
      } else {
        toast.error("Failed to resend email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 py-16">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden border border-neutral-100 dark:border-neutral-800">
        <div className="p-8">
          {/* ─── Header ─── */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              Welcome back
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
              Enter your email to sign in to your account
            </p>
          </div>

          {/* ─── Unverified Email Banner ─── */}
          {unverifiedUser && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-4 dark:border-amber-800/50 dark:bg-amber-950/30">
              <div className="flex items-start gap-3">
                <MailCheck className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                    Email not verified
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400/80 mt-1">
                    Check your inbox for a verification link, or request a new one below.
                  </p>
                  <button
                    onClick={handleResendVerification}
                    disabled={isLoading}
                    className="mt-2 text-xs font-semibold text-amber-700 underline underline-offset-2 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-200 disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? "Sending..." : "Resend verification email"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─── Login Form ─── */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                {...register("email")}
                className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                {...register("password")}
                className={errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>

          {/* ─── Divider ─── */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200 dark:border-neutral-800" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white dark:bg-neutral-900 px-2 text-neutral-500">
                  Or continue with
                </span>
              </div>
            </div>

            {/* ─── Google Sign-In ─── */}
            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <GoogleIcon />
                Continue with Google
              </Button>
            </div>
          </div>

          {/* ─── Footer ─── */}
          <p className="mt-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps Firebase Auth error codes to human-readable messages.
 * Prevents raw Firebase messages (e.g. "INVALID_LOGIN_CREDENTIALS") from surfacing.
 *
 * @param {string} code - Firebase error code
 * @returns {string} User-friendly error message
 */
function getFirebaseErrorMessage(code) {
  const messages = {
    "auth/user-not-found": "No account found with this email address.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/too-many-requests": "Too many failed attempts. Please try again later.",
    "auth/user-disabled": "This account has been disabled. Contact support.",
    "auth/network-request-failed": "Network error. Please check your connection.",
  };
  return messages[code] || "Sign in failed. Please try again.";
}

/** Google logo SVG icon */
function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 488 512"
    >
      <path
        fill="currentColor"
        d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
      />
    </svg>
  );
}
