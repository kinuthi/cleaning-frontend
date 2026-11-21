"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "./api";
import { useAuth } from "./auth";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

interface Toast {
  id: string;
  title: string;
  message?: string;
  link?: string;
  tone: "info" | "success" | "error";
}

interface NotificationsState {
  items: AppNotification[];
  unreadCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  toasts: Toast[];
  toast: (t: Omit<Toast, "id" | "tone"> & { tone?: Toast["tone"] }) => void;
  dismissToast: (id: string) => void;
}

const Ctx = createContext<NotificationsState | null>(null);
const POLL_MS = 30_000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seen = useRef<Set<string> | null>(null); // ids already shown, to toast only new ones

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback<NotificationsState["toast"]>(
    ({ tone = "info", ...t }) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((list) => [...list.slice(-2), { id, tone, ...t }]);
      setTimeout(() => dismissToast(id), 6000);
    },
    [dismissToast],
  );

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api<{ results: AppNotification[]; unreadCount: number }>("/notifications?limit=20", { token });
      // Pop a toast for unread notifications that arrived since the last poll.
      if (seen.current) {
        data.results
          .filter((n) => !n.read && !seen.current!.has(n.id))
          .slice(0, 2)
          .forEach((n) => toast({ title: n.title, message: n.message, link: n.link }));
      }
      seen.current = new Set(data.results.map((n) => n.id));
      setItems(data.results);
      setUnreadCount(data.unreadCount);
    } catch {
      /* offline or token expired: try again on next poll */
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    if (!token) {
      seen.current = null;
      return;
    }
    const first = setTimeout(refresh, 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [token, refresh]);

  const markRead = useCallback(
    async (id: string) => {
      const target = items.find((n) => n.id === id);
      if (!target || target.read) return;
      setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      await api(`/notifications/${id}/read`, { method: "PATCH", token }).catch(() => {});
    },
    [items, token],
  );

  const markAllRead = useCallback(async () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    await api("/notifications/read-all", { method: "POST", token }).catch(() => {});
  }, [token]);

  const remove = useCallback(
    async (id: string) => {
      const target = items.find((n) => n.id === id);
      setItems((list) => list.filter((n) => n.id !== id));
      if (target && !target.read) setUnreadCount((c) => Math.max(0, c - 1));
      await api(`/notifications/${id}`, { method: "DELETE", token }).catch(() => {});
    },
    [items, token],
  );

  const value = useMemo(
    () => ({
      items: token ? items : [],
      unreadCount: token ? unreadCount : 0,
      loading,
      refresh,
      markRead,
      markAllRead,
      remove,
      toasts,
      toast,
      dismissToast,
    }),
    [token, items, unreadCount, loading, refresh, markRead, markAllRead, remove, toasts, toast, dismissToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationsProvider>");
  return ctx;
}

/** "5m ago", "3h ago", "2d ago", or a date. */
export function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}
