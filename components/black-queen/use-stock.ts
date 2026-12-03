"use client";

import { useCallback, useEffect, useState } from "react";
import type { Stock } from "@/lib/black-queen-store";

export function useStock() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState("");
  const [receivedAt, setReceivedAt] = useState(0);
  const [now, setNow] = useState(0);
  const accept = useCallback((next: Stock) => {
    setStock((current) => current && current.revision > next.revision ? current : next);
    setReceivedAt(Date.now());
    setOnline(true);
    setError("");
  }, []);
  useEffect(() => {
    let disposed = false;
    let timeout: ReturnType<typeof setTimeout>;
    let active = false;
    let request: AbortController | undefined;
    async function poll() {
      if (active || disposed) return;
      clearTimeout(timeout);
      active = true;
      request = new AbortController();
      const deadline = setTimeout(() => request?.abort(), 6000);
      try {
        const response = await fetch("/api/black-queen", { cache: "no-store", signal: request.signal });
        const data = await response.json();
        if (!response.ok || !data.stock) throw new Error(data.error || "Sin conexión");
        if (!disposed) accept(data.stock);
      } catch (error) {
        if (!disposed) { setOnline(false); setError(error instanceof Error ? error.message : "Sin conexión"); }
      } finally {
        active = false;
        clearTimeout(deadline);
        if (!disposed) timeout = setTimeout(poll, 5000);
      }
    }
    void poll();
    const clock = setInterval(() => setNow(Date.now()), 1000);
    const refresh = () => { if (!document.hidden) void poll(); };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => { disposed = true; clearTimeout(timeout); clearInterval(clock); request?.abort(); document.removeEventListener("visibilitychange", refresh); window.removeEventListener("focus", refresh); };
  }, [accept]);
  return { stock, online, error, fresh: !!receivedAt && now - receivedAt < 20000, accept };
}
