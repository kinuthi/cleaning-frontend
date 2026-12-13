import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME } from "@/lib/config";
import { prettyPhone } from "@/lib/links";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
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
        <div>
          <p className="text-sm font-medium text-sun-400">Contact us</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={`tel:${CONTACT_PHONE}`} className="inline-flex items-center gap-2 hover:text-white">
                <PhoneIcon width={16} height={16} /> {prettyPhone(CONTACT_PHONE)}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${CONTACT_PHONE.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white"
              >
                <WhatsAppIcon width={16} height={16} /> WhatsApp us
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white">
                {CONTACT_EMAIL}
              </a>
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
