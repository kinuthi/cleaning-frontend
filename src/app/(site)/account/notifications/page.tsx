"use client";

import { NotificationsList } from "@/components/notifications/NotificationsList";
import { RequireAuth } from "@/components/RequireAuth";

export default function AccountNotificationsPage() {
  return (
    <RequireAuth role="CUSTOMER">
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">Notifications</h1>
        <p className="mt-1 text-slate-600">Updates about your account.</p>
        <div className="mt-6">
          <NotificationsList />
        </div>
      </div>
    </RequireAuth>
  );
}
