import { Suspense } from "react";
import { KycView } from "./KycView";

export default function AdminKycPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <KycView />
    </Suspense>
  );
}
