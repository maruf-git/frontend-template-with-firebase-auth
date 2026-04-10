"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import toast from "react-hot-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Home / Dashboard Page
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The root page of the application.
 *
 * Behaviour:
 * - If the user is authenticated (verified + synced), shows a welcome dashboard.
 * - If not authenticated, shows login/signup call-to-action buttons.
 *
 * Note: This page does NOT redirect unauthenticated users. It gracefully shows
 * public content instead. Protected pages (like /profile) handle their own redirects.
 */
export default function Home() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
    } catch (error) {
      toast.error("Failed to log out. Please try again.");
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-6">
      <div className="max-w-xl w-full text-center space-y-8">

        {/* ─── Heading ─── */}
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            Authentication Template
          </h1>
          <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
            Next.js · Firebase · Express · MongoDB
          </p>
        </div>

        {/* ─── Authenticated View ─── */}
        {user ? (
          <div className="bg-white dark:bg-neutral-900 p-8 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-800 space-y-6">
            {/* Avatar — first letter of email */}
            <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-800 rounded-full mx-auto flex items-center justify-center text-2xl font-semibold text-neutral-600 dark:text-neutral-300 uppercase">
              {user.email?.charAt(0)}
            </div>

            <div>
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
                Welcome back!
              </h2>
              <p className="text-neutral-500 dark:text-neutral-400 mt-1 text-sm">
                {user.email}
              </p>
              {/* Show auth provider badge */}
              {user.dbProfile?.authProvider && (
                <span className="mt-2 inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 capitalize">
                  {user.dbProfile.authProvider === "google" ? "Google Account" : "Email & Password"}
                </span>
              )}
            </div>

            {/* MongoDB sync confirmation */}
            {user.dbProfile && (
              <div className="text-sm text-left bg-neutral-50 dark:bg-neutral-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Sync Status
                </p>
                <p className="font-mono text-xs text-neutral-600 dark:text-neutral-400 truncate">
                  🟢 MongoDB ID: {user.dbProfile._id}
                </p>
                <p className="font-mono text-xs text-neutral-600 dark:text-neutral-400 truncate">
                  🔑 Firebase UID: {user.uid}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/profile" className="flex-1">
                <Button variant="outline" className="w-full">
                  View Profile
                </Button>
              </Link>
              <Button onClick={handleLogout} variant="destructive" className="flex-1">
                Sign Out
              </Button>
            </div>
          </div>
        ) : (
          /* ─── Unauthenticated View ─── */
          <div className="flex items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="w-32 shadow-sm">
                Log In
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="w-32">
                Sign Up
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
