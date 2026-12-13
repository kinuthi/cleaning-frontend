import Link from "next/link";
import { BusinessCard } from "@/components/BusinessCard";
import { HeroSearch } from "@/components/HeroSearch";
import { PinIcon, SparkleIcon, WhatsAppIcon } from "@/components/icons";
import { getLatestBusinesses } from "@/lib/server";

export default function Home() {
  return (
    <>
      <section className="hero-gradient relative overflow-hidden px-4 pb-20 pt-16 text-white sm:pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/60 bg-navy-950/30 px-4 py-1.5 text-xs font-medium tracking-wide text-sun-400 uppercase">
            <SparkleIcon width={14} height={14} /> Cleaners &amp; laundromats near you
          </span>
          <h1 className="mt-6 text-4xl font-medium tracking-tight sm:text-6xl">
            Find a trusted cleaner or laundromat in minutes
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-navy-100">
            Search your area, compare local businesses, and reach them directly by phone or WhatsApp. No middlemen,
            no booking fees.
          </p>
          <div className="mt-10">
            <HeroSearch />
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-10 grid w-full max-w-5xl gap-4 px-4 sm:grid-cols-2">
        <CategoryTile
          href="/search?category=CLEANING"
          title="Cleaning companies"
          text="Home, office, deep cleaning, sofas, carpets and move-outs."
        />
        <CategoryTile
          href="/search?category=LAUNDROMAT"
          title="Laundromats"
          text="Wash & fold, dry cleaning, ironing, duvets and pick-up."
        />
      </section>

      <LatestListings />

      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-3xl font-medium text-navy-900">How it works</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              { icon: <PinIcon width={22} height={22} />, t: "Share your location", d: "Use your phone's location or search for your estate or street." },
              { icon: <SparkleIcon width={22} height={22} />, t: "Compare nearby options", d: "See who's closest, what services they offer and their opening hours." },
              { icon: <WhatsAppIcon width={22} height={22} />, t: "Call or WhatsApp", d: "Contact the business directly to agree on price and time." },
            ].map((s, i) => (
              <div key={s.t} className="rounded-xl border border-slate-200 p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-lg bg-navy-900 text-sun-400">{s.icon}</span>
                  <span className="text-sm font-medium text-slate-400">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-medium text-slate-900">{s.t}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hero-gradient px-4 py-16 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex-1">
            <h2 className="text-3xl font-medium">Own a cleaning company or laundromat?</h2>
            <p className="mt-2 text-navy-100">List your business for free and get calls and WhatsApp messages from customers nearby.</p>
          </div>
          <Link
            href="/register?as=vendor"
            className="rounded-lg bg-sun-400 px-6 py-3 font-medium text-navy-950 shadow-lg hover:bg-sun-500"
          >
            List your business
          </Link>
        </div>
      </section>
    </>
  );
}

function CategoryTile({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-slate-200 bg-white p-6 shadow-lg transition hover:-translate-y-0.5 hover:border-sun-400"
    >
      <h2 className="text-xl font-medium text-navy-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
      <span className="mt-4 inline-block text-sm font-medium text-navy-600 group-hover:text-navy-800">Browse →</span>
    </Link>
  );
}

async function LatestListings() {
  const businesses = await getLatestBusinesses(6);
  if (businesses.length === 0) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-3xl font-medium text-navy-900">Recently listed</h2>
        <Link href="/search" className="text-sm font-medium text-navy-600 hover:text-navy-800">
          See all →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {businesses.map((b) => (
          <BusinessCard key={b.id} business={b} />
        ))}
      </div>
    </section>
  );
}
