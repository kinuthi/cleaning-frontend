"use client";

import { NotificationsList } from "@/components/notifications/NotificationsList";
import { RequireAuth } from "@/components/RequireAuth";

export default function OwnerNotificationsPage() {
  return (
    <RequireAuth role={["VENDOR", "ADMIN"]}>
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">Notifications</h1>
        <p className="mt-1 text-slate-600">Updates about your account and listings.</p>
        <div className="mt-6">
          <NotificationsList />
        </div>
      </div>
    </RequireAuth>
  );
}
