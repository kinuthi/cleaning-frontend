"use client";

import { NotificationsList } from "@/components/notifications/NotificationsList";

export default function AdminNotificationsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-4 text-sm text-slate-600">New sign-ups, listings waiting for review, and edits by owners.</p>
      <NotificationsList />
    </div>
  );
}
