"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const REFRESH_THROTTLE_MS = 5000;

export function RefreshOnFocus() {
  const router = useRouter();

  useEffect(() => {
    let lastRefresh = 0;

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (lastRefresh !== 0 && now - lastRefresh < REFRESH_THROTTLE_MS) return;
      lastRefresh = now;
      router.refresh();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [router]);

  return null;
}
