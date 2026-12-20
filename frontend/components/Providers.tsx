"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const setUser = useAppStore((s) => s.setUser);
  const setAuthChecked = useAppStore((s) => s.setAuthChecked);
  const setWishlistKeys = useAppStore((s) => s.setWishlistKeys);
  const setCheckoutDraft = useAppStore((s) => s.setCheckoutDraft);

  useEffect(() => {
    try {
      const savedDraft = window.sessionStorage.getItem("trivana_draft");
      if (savedDraft) setCheckoutDraft(JSON.parse(savedDraft));
    } catch {
      // ignore
    }

    apiFetch<{ authenticated: boolean; user: any }>("/auth/me")
      .then((res) => {
        if (res.authenticated && res.user) {
          setUser(res.user);
          apiFetch<{ items: { item_type: string; item_id: number }[] }>("/wishlist")
            .then((wl) => setWishlistKeys(wl.items.map((i) => `${i.item_type}:${i.item_id}`)))
            .catch(() => {});
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, [setUser, setAuthChecked, setWishlistKeys, setCheckoutDraft]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
