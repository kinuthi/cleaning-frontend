import type { ListingStatus } from "@/lib/types";

const STYLES: Record<ListingStatus, string> = {
  PENDING: "bg-sun-100 text-orange-800",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
};
const LABELS: Record<ListingStatus, string> = {
  PENDING: "Pending review",
  APPROVED: "Live",
  REJECTED: "Rejected",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>{LABELS[status]}</span>;
}
