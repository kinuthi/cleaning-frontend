"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Cart } from "@/lib/types";

/** Header cart link with the number of items; refreshes on "cart-changed". */
export function CartLink({ className = "" }: { className?: string }) {
  const { token } = useAuth();
  const [count, setCount] = useState(0);
  useEffect(() => {
    const load = () =>
      api<{ cart: Cart }>("/cart", { token })
        .then(({ cart }) => setCount(cart.items.length))
        .catch(() => {});
    load();
    window.addEventListener("cart-changed", load);
    return () => window.removeEventListener("cart-changed", load);
  }, [token]);
  return (
    <Link href="/cart" className={className}>
      Cart{count > 0 && <span className="ml-1 rounded-full bg-sun-400 px-1.5 text-xs font-semibold text-navy-950">{count}</span>}
    </Link>
  );
}
