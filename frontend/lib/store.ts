"use client";

import { create } from "zustand";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED";
export type LanguageCode = "en" | "hi" | "hinglish";

export interface UserProfile {
  id: number;
  email: string;
  phone?: string | null;
  full_name: string;
  role: "customer" | "partner" | "vendor" | "admin";
  city: string;
  bio?: string;
  is_verified: boolean;
  is_demo_account: boolean;
  loyalty_points: number;
  referral_code?: string;
}

export interface CheckoutDraft {
  booking_type: "property" | "package" | "party" | "transport" | "activity" | "combo" | "mystery";
  title: string;
  subtitle?: string;
  image_url?: string;
  check_in_date?: string;
  check_out_date?: string;
  guests_count: number;
  nights?: number;
  estimated_total_minor: number;
  items: {
    item_type: string;
    item_ref_id: number;
    quantity: number;
    nights: number;
    label: string;
    unit_price_minor: number;
  }[];
}

interface AppState {
  user: UserProfile | null;
  authChecked: boolean;
  currency: CurrencyCode;
  language: LanguageCode;
  aiWidgetOpen: boolean;
  aiInitialPrompt: string;
  checkoutDraft: CheckoutDraft | null;
  wishlistKeys: string[];
  setUser: (user: UserProfile | null) => void;
  setAuthChecked: (v: boolean) => void;
  setCurrency: (c: CurrencyCode) => void;
  setLanguage: (l: LanguageCode) => void;
  setAiWidgetOpen: (open: boolean, initialPrompt?: string) => void;
  setCheckoutDraft: (draft: CheckoutDraft | null) => void;
  toggleWishlistKey: (key: string) => void;
  setWishlistKeys: (keys: string[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  authChecked: false,
  currency: "INR",
  language: "en",
  aiWidgetOpen: false,
  aiInitialPrompt: "",
  checkoutDraft: null,
  wishlistKeys: [],
  setUser: (user) => set({ user }),
  setAuthChecked: (authChecked) => set({ authChecked }),
  setCurrency: (currency) => set({ currency }),
  setLanguage: (language) => set({ language }),
  setAiWidgetOpen: (aiWidgetOpen, aiInitialPrompt = "") =>
    set({ aiWidgetOpen, aiInitialPrompt }),
  setCheckoutDraft: (checkoutDraft) => {
    if (typeof window !== "undefined") {
      try {
        if (checkoutDraft)
          window.sessionStorage.setItem("trivana_draft", JSON.stringify(checkoutDraft));
        else window.sessionStorage.removeItem("trivana_draft");
      } catch {
        // ignore
      }
    }
    set({ checkoutDraft });
  },
  toggleWishlistKey: (key) =>
    set((s) => ({
      wishlistKeys: s.wishlistKeys.includes(key)
        ? s.wishlistKeys.filter((k) => k !== key)
        : [...s.wishlistKeys, key],
    })),
  setWishlistKeys: (wishlistKeys) => set({ wishlistKeys }),
}));
