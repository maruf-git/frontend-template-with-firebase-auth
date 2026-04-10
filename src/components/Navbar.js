"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { LayoutDashboard, LogOut, User, Menu, X, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      setIsProfileOpen(false);
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-bold text-xl">
                A
              </div>
              <span className="font-semibold text-neutral-900 dark:text-white tracking-tight">
                Auth SaaS
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            {user && (
              <div className="hidden md:block">
                <Link
                  href="/"
                  className="text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                >
                  Dashboard
                </Link>
              </div>
            )}
          </div>

          {!loading && (
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white p-1 pr-3 shadow-sm hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800 transition-all focus:outline-none focus:ring-2 focus:ring-neutral-200"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-medium text-neutral-600 dark:text-neutral-300 uppercase">
                      {user.email?.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200 max-w-[120px] truncate">
                      {user.email?.split("@")[0]}
                    </span>
                    <ChevronDown className="h-4 w-4 text-neutral-500" />
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-neutral-200 bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 animate-in fade-in zoom-in-95 duration-100">
                      <div className="p-2">
                        <div className="px-2 py-2 mb-2 border-b border-neutral-100 dark:border-neutral-800">
                          <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                            {user.email}
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                            ID: {user.dbProfile?._id || user.uid?.slice(0, 8) + "..."}
                          </p>
                        </div>
                        
                        <Link
                          href="/profile"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-colors"
                        >
                          <User className="h-4 w-4" />
                          Profile
                        </Link>
                        
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors mt-1"
                        >
                          <LogOut className="h-4 w-4" />
                          Log out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="text-sm font-medium">Log in</Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="text-sm font-medium shadow-sm">Sign up</Button>
                  </Link>
                </>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <div className="flex flex-1 items-center justify-end md:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-neutral-700 dark:text-neutral-300"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 animate-in slide-in-from-top-2">
          <div className="space-y-1 px-4 pb-3 pt-2">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-3 py-3 mb-2 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-sm font-medium text-neutral-600 dark:text-neutral-300 uppercase">
                    {user.email?.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                      {user.email}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      Standard Plan
                    </div>
                  </div>
                </div>
                
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-base font-medium text-neutral-900 hover:bg-neutral-50 dark:text-white dark:hover:bg-neutral-900"
                >
                  <LayoutDashboard className="h-5 w-5 text-neutral-500" />
                  Dashboard
                </Link>
                
                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-base font-medium text-neutral-900 hover:bg-neutral-50 dark:text-white dark:hover:bg-neutral-900"
                >
                  <User className="h-5 w-5 text-neutral-500" />
                  Profile
                </Link>
                
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-5 w-5" />
                  Sign out
                </button>
              </>
            ) : (
              <div className="grid gap-2 py-4">
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center">Log in</Button>
                </Link>
                <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full justify-center shadow-sm">Sign up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
