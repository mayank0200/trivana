export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const DEMO_MODE =
  (process.env.NEXT_PUBLIC_DEMO_MODE ?? "true").toLowerCase() !== "false";

export const FX_RATES: Record<string, number> = {
  INR: 1.0,
  USD: 0.0119,
  EUR: 0.011,
  GBP: 0.0094,
  AED: 0.0437,
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
};

export function formatMoney(
  amountMinor: number | undefined | null,
  currency = "INR"
): string {
  const minor = typeof amountMinor === "number" ? amountMinor : 0;
  const rate = FX_RATES[currency] ?? 1;
  const major = (minor / 100) * rate;
  const sym = CURRENCY_SYMBOLS[currency] ?? "₹";
  if (currency === "INR") {
    return `${sym}${Math.round(major).toLocaleString("en-IN")}`;
  }
  return `${sym}${major.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("trivana_token");
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem("trivana_token", token);
    else window.localStorage.removeItem("trivana_token");
  } catch {
    // ignore storage errors
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data.detail || data.message || detail;
    } catch {
      // keep default
    }
    throw new Error(detail);
  }
  return res.json();
}
