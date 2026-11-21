"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { timeAgo, useNotifications } from "@/lib/notifications";
import { BellIcon } from "./NotificationBell";
import { NotificationIcon } from "./NotificationIcon";

/** Full-page notifications list with unread filter, mark read and delete. */
export function NotificationsList() {
  const { items, unreadCount, markRead, markAllRead, remove, loading } = useNotifications();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const router = useRouter();
  const shown = filter === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 font-medium capitalize ${filter === f ? "bg-white text-navy-900 shadow-sm" : "text-slate-600"}`}
            >
              {f}
              {f === "unread" && unreadCount > 0 && ` (${unreadCount})`}
            </button>
          ))}
        </div>
        <button
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="text-sm font-medium text-navy-700 hover:underline disabled:text-slate-400 disabled:no-underline"
        >
          Mark all as read
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="px-5 py-16 text-center text-slate-500">
          <BellIcon className="mx-auto mb-3 text-slate-300" />
          {loading ? "Loading…" : filter === "unread" ? "No unread notifications." : "No notifications yet."}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {shown.map((n) => (
            <li key={n.id} className={`group flex gap-4 px-5 py-4 ${n.read ? "" : "bg-sun-100/30"}`}>
              <NotificationIcon type={n.type} />
              <button
                className="min-w-0 flex-1 text-left"
                onClick={() => {
                  markRead(n.id);
                  if (n.link) router.push(n.link);
                }}
              >
                <p className={`text-sm ${n.read ? "text-slate-700" : "font-medium text-slate-900"}`}>{n.title}</p>
                {n.message && <p className="mt-0.5 text-sm text-slate-500">{n.message}</p>}
                <p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
              </button>
              <div className="flex shrink-0 items-start gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                {!n.read && (
                  <button onClick={() => markRead(n.id)} className="rounded-md px-2 py-1 text-xs text-navy-700 hover:bg-navy-50">
                    Mark read
                  </button>
                )}
                <button onClick={() => remove(n.id)} className="rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
