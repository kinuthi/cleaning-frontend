"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/lib/auth";
import { NotificationsProvider } from "@/lib/notifications";
import { MapsProvider } from "./maps";
import { Toaster } from "./notifications/Toaster";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <NotificationsProvider>
        <MapsProvider>{children}</MapsProvider>
        <Toaster />
      </NotificationsProvider>
    </AuthProvider>
  );
}
