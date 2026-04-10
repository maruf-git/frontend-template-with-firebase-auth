"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { User, Mail, Shield, Key, Calendar } from "lucide-react";

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 dark:border-neutral-50"></div>
      </div>
    );
  }

  // Format creation time
  const createdAt = user.metadata?.creationTime 
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Recently";

  return (
    <div className="flex-1 bg-neutral-50 dark:bg-neutral-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            Account Settings
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            Manage your profile information, view your identity sync status, and control your security.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Column: Context Links */}
          <div className="space-y-1 lg:col-span-1">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-4 lg:pb-0">
              <button className="flex items-center gap-3 rounded-lg bg-white dark:bg-neutral-900 px-3 py-2.5 text-sm font-medium text-neutral-900 dark:text-white shadow-sm ring-1 ring-neutral-200 dark:ring-neutral-800 transition-all">
                <User className="h-4 w-4" />
                Profile
              </button>
              <button className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/50 hover:text-neutral-900 dark:hover:text-white transition-all">
                <Shield className="h-4 w-4" />
                Security
              </button>
              <button className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/50 hover:text-neutral-900 dark:hover:text-white transition-all">
                <Key className="h-4 w-4" />
                API Keys
              </button>
            </nav>
          </div>

          {/* Right Column: Settings Panels */}
          <div className="space-y-8 lg:col-span-2">
            
            {/* General Information Panel */}
            <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
              <div className="border-b border-neutral-200 dark:border-neutral-800 px-6 py-5">
                <h3 className="text-lg font-medium leading-6 text-neutral-900 dark:text-white">
                  Profile Information
                </h3>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  Personal details and synced database records.
                </p>
              </div>
              <div className="px-6 py-6 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-3xl font-medium text-neutral-600 dark:text-neutral-300 ring-4 ring-white dark:ring-neutral-950 uppercase shadow-sm">
                    {user.email?.charAt(0)}
                  </div>
                  <div>
                    <Button variant="outline" size="sm">
                      Change avatar
                    </Button>
                    <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                      JPG, GIF or PNG. 1MB max.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Email address
                    </label>
                    <div className="mt-2 flex rounded-md shadow-sm">
                      <span className="inline-flex items-center rounded-l-md border border-r-0 border-neutral-200 bg-neutral-50 px-3 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950 sm:text-sm">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-neutral-200 bg-neutral-100 px-3 py-2 text-neutral-500 sm:text-sm dark:border-neutral-800 dark:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Member since
                    </label>
                    <div className="mt-2 flex rounded-md shadow-sm">
                      <span className="inline-flex items-center rounded-l-md border border-r-0 border-neutral-200 bg-neutral-50 px-3 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950 sm:text-sm">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        disabled
                        value={createdAt}
                        className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-neutral-200 bg-neutral-100 px-3 py-2 text-neutral-500 sm:text-sm dark:border-neutral-800 dark:bg-neutral-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Auth Metadata Panel */}
            <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
              <div className="border-b border-neutral-200 dark:border-neutral-800 px-6 py-5">
                <h3 className="text-lg font-medium leading-6 text-neutral-900 dark:text-white">
                  System Synchronization
                </h3>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  Technical identifiers tied to your backend database and Firebase.
                </p>
              </div>
              <div className="px-6 py-6 divide-y divide-neutral-100 dark:divide-neutral-800">

                {/* Firebase UID */}
                <div className="flex justify-between items-center py-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">Firebase UID</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono mt-1">{user.uid}</p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20">
                    Active
                  </span>
                </div>

                {/* MongoDB ID */}
                <div className="flex justify-between items-center py-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">MongoDB Record ID</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono mt-1">
                      {user.dbProfile?._id || "Not yet synced"}
                    </p>
                  </div>
                  {user.dbProfile ? (
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20">
                      Synced
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-500/10 dark:text-yellow-500 dark:ring-yellow-500/20">
                      Pending
                    </span>
                  )}
                </div>

                {/* Auth Provider */}
                <div className="flex justify-between items-center py-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">Sign-up Method</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                      {user.dbProfile?.authProvider === "google" ? "Google OAuth" : user.dbProfile?.authProvider === "email" ? "Email & Password" : "—"}
                    </p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700 ring-1 ring-inset ring-neutral-200 capitalize dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700">
                    {user.dbProfile?.authProvider || "unknown"}
                  </span>
                </div>

                {/* Role */}
                <div className="flex justify-between items-center py-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">Account Role</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Access level assigned to this account</p>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset capitalize ${
                    user.dbProfile?.role === "admin"
                      ? "bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/10 dark:text-purple-400 dark:ring-purple-500/20"
                      : "bg-neutral-100 text-neutral-700 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700"
                  }`}>
                    {user.dbProfile?.role || "user"}
                  </span>
                </div>

                {/* Email Verified */}
                <div className="flex justify-between items-center py-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">Email Verification</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Confirmed by Firebase before database sync</p>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                    user.dbProfile?.isEmailVerified
                      ? "bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20"
                      : "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20"
                  }`}>
                    {user.dbProfile?.isEmailVerified ? "Verified" : "Unverified"}
                  </span>
                </div>

              </div>
            </div>

            {/* Danger Zone */}
            <div className="rounded-xl border border-red-200 bg-red-50/30 dark:bg-red-950/10 shadow-sm dark:border-red-900/30 overflow-hidden">
               <div className="px-6 py-5">
                <h3 className="text-base font-semibold leading-6 text-red-600 dark:text-red-400">
                  Danger Zone
                </h3>
                <div className="mt-4 flex items-center justify-between">
                  <div className="max-w-md">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Permanently delete your account and all associated data from the servers. This action cannot be undone.
                    </p>
                  </div>
                  <Button variant="destructive" size="sm">
                    Delete account
                  </Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
