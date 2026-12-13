"use client";

import { NotificationsList } from "@/components/notifications/NotificationsList";

export default function OwnerNotificationsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
        <p className="text-slate-600">Updates about your account, listings and orders.</p>
        <div className="mt-6">
          <NotificationsList />
        </div>
    </div>
  );
}
