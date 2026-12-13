import { RequireAuth } from "@/components/RequireAuth";
import { CartView } from "./CartView";

export const metadata = { title: "Your cart", robots: { index: false, follow: true } };

export default function CartPage() {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">Your cart</h1>
        <p className="mt-1 text-slate-600">Machines and supplies from one or more vendors, paid in one go.</p>
        <div className="mt-6">
          <CartView />
        </div>
      </div>
    </RequireAuth>
  );
}
