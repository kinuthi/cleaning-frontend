import { Suspense } from "react";
import { SettingsView } from "./SettingsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <SettingsView />
    </Suspense>
  );
}
