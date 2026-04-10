"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
// Context Setup
// ─────────────────────────────────────────────────────────────────────────────

const AuthContext = createContext({});

/** Custom hook to access auth context anywhere in the component tree */
export const useAuth = () => useContext(AuthContext);

// ─────────────────────────────────────────────────────────────────────────────
// AuthProvider Component
// ─────────────────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ───────────────────────────────────────────────────────────────────────────
  // Backend Sync Helper
  // ───────────────────────────────────────────────────────────────────────────

  /**
   * Syncs the authenticated Firebase user with the Express/MongoDB backend.
   * Sends the Firebase ID token as a Bearer header. The backend verifies it
   * via Firebase Admin SDK and upserts the user record in MongoDB.
   *
   * @param {import("firebase/auth").User} firebaseUser - A verified Firebase user object
   * @returns {Promise<Object|null>} The MongoDB user document, or null on failure
   */
  const syncUserWithBackend = async (firebaseUser) => {
    if (!firebaseUser) return null;

    try {
      // Always fetch a fresh token to avoid using an expired one
      const token = await firebaseUser.getIdToken(/* forceRefresh */ true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

      const res = await axios.post(
        `${apiUrl}/auth/sync`,
        {}, // Empty body — all user data is decoded from the token server-side
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return res.data.data; // Returns the sanitized MongoDB user profile
    } catch (error) {
      console.error("[AuthContext] Failed to sync user with backend:", error);
      return null;
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Auth State Observer
  // ───────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    // Guard: Firebase is not initialized (e.g., missing .env.local keys)
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentFirebaseUser) => {
      if (currentFirebaseUser) {
        // ─── Email Verification Gate ───────────────────────────────────────
        // Google Sign-In users are always pre-verified by Google (emailVerified = true).
        // Email/password users must verify their inbox before gaining access.
        // If an unverified email/password user is detected, sign them out silently
        // so they cannot access protected routes or sync with the backend.
        if (!currentFirebaseUser.emailVerified) {
          await signOut(auth);
          setUser(null);
          setLoading(false);
          return;
        }

        // ─── Backend Sync ──────────────────────────────────────────────────
        // Only verified users reach this point. Sync with MongoDB backend.
        const dbUser = await syncUserWithBackend(currentFirebaseUser);

        setUser({
          ...currentFirebaseUser,
          dbProfile: dbUser, // Attach the MongoDB profile alongside the Firebase object
        });
      } else {
        // No Firebase session active — clear the user state
        setUser(null);
      }

      setLoading(false);
    });

    // Cleanup the listener when the provider unmounts
    return unsubscribe;
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // Auth Actions
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Signs in an existing user with email and password.
   * The login *page* is responsible for checking `emailVerified` after this resolves
   * and signing out + showing an error if the email has not been confirmed.
   *
   * @param {string} email
   * @param {string} password
   * @returns {Promise<import("firebase/auth").UserCredential>}
   */
  const login = (email, password) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env.local file.");
    return signInWithEmailAndPassword(auth, email, password);
  };

  /**
   * Creates a new account with email and password.
   * The signup *page* is responsible for:
   *   1. Calling `sendEmailVerification` on the returned user.
   *   2. Signing the user out immediately.
   *   3. Showing a "check your inbox" UI state.
   * The user is NOT authenticated (i.e., not synced to backend) until verified.
   *
   * @param {string} email
   * @param {string} password
   * @returns {Promise<import("firebase/auth").UserCredential>}
   */
  const signup = (email, password) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env.local file.");
    return createUserWithEmailAndPassword(auth, email, password);
  };

  /**
   * Signs in via Google OAuth popup.
   * Google accounts are pre-verified (emailVerified = true) so users are
   * immediately synced to the backend and granted full access.
   *
   * @returns {Promise<import("firebase/auth").UserCredential>}
   */
  const loginWithGoogle = () => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env.local file.");
    return signInWithPopup(auth, googleProvider);
  };

  /**
   * Signs out the current user and clears the local auth state.
   *
   * @returns {Promise<void>}
   */
  const logout = () => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env.local file.");
    return signOut(auth);
  };

  /**
   * Resends the verification email to the currently signed-in (but unverified) user.
   * Used on the login page when the user tries to log in without verifying first.
   *
   * @param {import("firebase/auth").User} firebaseUser - The unverified Firebase user
   * @returns {Promise<void>}
   */
  const resendVerificationEmail = (firebaseUser) => {
    if (!firebaseUser) throw new Error("No user provided to resend verification email.");
    return sendEmailVerification(firebaseUser);
  };

  /**
   * Sends a password reset email to the given address via Firebase.
   *
   * Firebase generates a secure, time-limited reset link and sends it to the
   * user's inbox. Clicking the link opens Firebase's hosted reset UI (or a
   * custom URL configured in Firebase Console → Authentication → Templates).
   *
   * This function works entirely client-side — no backend endpoint is needed
   * because Firebase manages the reset token, expiry, and email delivery.
   *
   * If the email is not registered, Firebase still returns success to prevent
   * user enumeration attacks (this is intentional behaviour).
   *
   * @param {string} email - The email address to send the reset link to
   * @returns {Promise<void>}
   */
  const resetPassword = (email) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env.local file.");
    return sendPasswordResetEmail(auth, email);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Context Value
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        loginWithGoogle,
        logout,
        resendVerificationEmail,
        resetPassword,
        loading,
      }}
    >
      {/* Block rendering of children until the initial auth check is complete */}
      {!loading && children}
    </AuthContext.Provider>
  );
};
