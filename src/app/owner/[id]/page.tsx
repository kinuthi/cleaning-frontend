import { Suspense } from "react";
import { EditListing } from "./EditListing";

export default function EditListingPage({ params }: PageProps<"/owner/[id]">) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
      {params.then(({ id }) => (
        <EditListing id={id} />
      ))}
    </Suspense>
  );
}
