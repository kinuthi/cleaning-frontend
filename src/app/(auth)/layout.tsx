import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { SITE_NAME } from "@/lib/config";

const POINTS = [
  { icon: <PinIcon />, title: "Found by nearby customers", text: "Show up when people search for cleaners or laundromats in your area." },
  { icon: <WhatsAppIcon />, title: "Chats straight to your WhatsApp", text: "Customers message or call you directly. No middlemen, no commission." },
  { icon: <PhoneIcon />, title: "See what's working", text: "Track page views, calls and WhatsApp chats from your dashboard." },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Brand panel */}
      <aside className="hero-gradient relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
        <Link href="/" aria-label={`${SITE_NAME} home`}>
          <Logo tone="light" />
        </Link>
        <div>
          <h2 className="max-w-md text-4xl leading-tight font-bold tracking-tight">
            Grow your cleaning or laundry business with local customers.
          </h2>
          <ul className="mt-10 space-y-6">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-sun-400 ring-1 ring-white/15">{p.icon}</span>
                <span>
                  <span className="block font-medium">{p.title}</span>
                  <span className="block text-sm text-navy-100">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-navy-200">© {SITE_NAME}</p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between p-5 lg:hidden">
          <Link href="/" aria-label={`${SITE_NAME} home`}>
            <Logo />
          </Link>
        </div>
        <div className="hidden justify-end p-6 lg:flex">
          <Link href="/" className="text-sm font-medium text-slate-500 hover:text-navy-700">
            ← Back to site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-16 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
