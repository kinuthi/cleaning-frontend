import Link from "next/link";
import { SITE_NAME } from "@/lib/config";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <Logo tone="light" />
          <p className="mt-3 max-w-xs text-sm text-navy-200">
            Cleaners, laundromats, stewards, machines, supplies and repairs, all near you.
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-sun-400">Find</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/search?category=CLEANING" className="hover:text-white">
                Cleaning companies
              </Link>
            </li>
            <li>
              <Link href="/search?category=LAUNDROMAT" className="hover:text-white">
                Laundromats
              </Link>
            </li>
            <li>
              <Link href="/search?category=STEWARD" className="hover:text-white">
                Cleaning stewards
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-white">
                Machines &amp; supplies
              </Link>
            </li>
            <li>
              <Link href="/search?category=REPAIR" className="hover:text-white">
                Machine repairs
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-sun-400">For businesses</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/register?as=vendor" className="hover:text-white">
                List your business free
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Vendor login
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-navy-200">
        © {SITE_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
