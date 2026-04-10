"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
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

const signupSchema = z
  .object({
    email: z.string().email({ message: "Please enter a valid email address" }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// ─────────────────────────────────────────────────────────────────────────────
// Signup Page Component
// ─────────────────────────────────────────────────────────────────────────────

export default function SignupPage() {
  const { signup, loginWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Controls whether to show the "check your inbox" confirmation screen.
   * Set to the user's email address after a verification email is dispatched.
   */
  const [verificationSentTo, setVerificationSentTo] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Handlers
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Handles new account registration with email and password.
   *
   * Flow:
   *  1. Create the Firebase account via `createUserWithEmailAndPassword`.
   *  2. Immediately send a verification email to the registered address.
   *  3. Sign the user out right away — they should NOT gain access until verified.
   *  4. Switch the UI to the "check your inbox" confirmation screen.
   *
   * The user must click the link in their inbox, then log in.
   * The AuthContext observer will gate access if `emailVerified` is still false.
   */
  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      // Step 1: Create the Firebase account
      const credential = await signup(data.email, data.password);
      const firebaseUser = credential.user;

      // Step 2: Send verification email before granting any access
      await sendEmailVerification(firebaseUser);

      // Step 3: Sign the user out immediately — verified access only
      await signOut(auth);

      // Step 4: Switch UI to the confirmation screen
      setVerificationSentTo(data.email);
    } catch (error) {
      console.error("[SignupPage] Signup error:", error);
      const message = getFirebaseErrorMessage(error.code);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles Google OAuth sign-up.
   * Google accounts are pre-verified by Google (emailVerified = true).
   * The AuthContext observer will immediately sync the user to the backend
   * and grant full access — no email verification step needed.
   */
  const handleGoogleSignup = async () => {
    try {
      setIsLoading(true);
      await loginWithGoogle();
      // AuthContext handles the redirect via onAuthStateChanged
      toast.success("Account created! Welcome aboard.");
      // Navigation is handled by the home page based on `user` state
    } catch (error) {
      console.error("[SignupPage] Google signup error:", error);
      if (error.code === "auth/popup-closed-by-user") return;
      toast.error(error.message || "Failed to sign up with Google.");
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render — Check Your Inbox Screen
  // ─────────────────────────────────────────────────────────────────────────

  if (verificationSentTo) {
    return (
      <div className="flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 py-16">
        <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden border border-neutral-100 dark:border-neutral-800">
          <div className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/50">
              <MailCheck className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
              Check your inbox
            </h2>
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
              We&apos;ve sent a verification link to{" "}
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                {verificationSentTo}
              </span>
              . Click the link in the email to activate your account.
            </p>
            <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">
              Didn&apos;t receive it? Check your spam folder or contact support.
            </p>
            <Link href="/login" className="mt-6 block">
              <Button variant="outline" className="w-full">
                Go to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render — Signup Form
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 py-16">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden border border-neutral-100 dark:border-neutral-800">
        <div className="p-8">
          {/* ─── Header ─── */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              Create an account
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
              Enter your details below to get started
            </p>
          </div>

          {/* ─── Signup Form ─── */}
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
              <Label htmlFor="password">Password</Label>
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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register("confirmPassword")}
                className={
                  errors.confirmPassword ? "border-red-500 focus-visible:ring-red-500" : ""
                }
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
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

            {/* ─── Google Sign-up ─── */}
            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={handleGoogleSignup}
                disabled={isLoading}
              >
                <GoogleIcon />
                Continue with Google
              </Button>
            </div>
          </div>

          {/* ─── Footer ─── */}
          <p className="mt-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              Sign in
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
 *
 * @param {string} code - Firebase error code
 * @returns {string} User-friendly error message
 */
function getFirebaseErrorMessage(code) {
  const messages = {
    "auth/email-already-in-use":
      "An account with this email already exists. Please sign in instead.",
    "auth/invalid-email": "The email address is invalid.",
    "auth/weak-password": "Password is too weak. Use at least 6 characters.",
    "auth/network-request-failed":
      "Network error. Please check your connection and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  };
  return messages[code] || "Something went wrong. Please try again.";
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
