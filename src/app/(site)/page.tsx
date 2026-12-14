import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessCard } from "@/components/BusinessCard";
import { HeroSearch } from "@/components/HeroSearch";
import { PinIcon, SparkleIcon, WhatsAppIcon } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { MARKETPLACE } from "@/lib/catalog";
import { getLatestBusinesses, getLatestProducts } from "@/lib/server";
import { SITE_NAME } from "@/lib/config";
import { JsonLd, pageMetadata, SITE_DESCRIPTION } from "@/lib/seo";
import { siteJsonLd } from "@/lib/structuredData";

const HOME_TITLE = `${SITE_NAME} – Book cleaners, laundromats & cleaning machines near you in Kenya`;

export const metadata: Metadata = {
  ...pageMetadata({ title: HOME_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: HOME_TITLE },
};

export default function Home() {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-navy-950 to-navy-800 px-4 pb-56 pt-12 text-white sm:pb-60 sm:pt-16 lg:pb-64 lg:pt-20">
        {/* Background scene; the fades keep the text readable over it. */}
        {/* Phones and tablets: the scene fills only the bottom of the hero so it isn't blown up. */}
        <div className="absolute inset-x-0 bottom-0 -z-20 h-[460px] bg-[#011550] pb-10 [mask-image:linear-gradient(to_bottom,transparent,black_40%)] sm:h-[600px] lg:inset-y-0 lg:h-auto lg:bg-transparent lg:pb-0 lg:[mask-image:none]">
          {/* Below lg the road strip under the scene sits behind the overlapping category cards. */}
          <div className="relative h-full">
            <Image src="/hero-bg.svg" alt="" fill priority unoptimized sizes="100vw" className="object-cover object-bottom" />
          </div>
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/85 via-navy-950/55 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-3/4 bg-[radial-gradient(ellipse_at_center,rgb(1_21_80/0.5),transparent_70%)]" />

        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/60 bg-navy-950/40 px-4 py-1.5 text-xs font-medium tracking-wide text-sun-400 uppercase">
            <SparkleIcon width={14} height={14} /> Everything cleaning, in one place
          </span>
          <h1 className="mt-6 text-4xl font-medium tracking-tight drop-shadow-sm sm:text-5xl lg:text-6xl">
            Cleaners, laundromats, machines and supplies near you
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-navy-100">
            Book trusted cleaners and laundromats nearby, rent or buy cleaning machines, order detergents, and get
            machines repaired. Pay by M-Pesa or card.
          </p>
          <div className="mx-auto mt-7 flex max-w-xs flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
            <Link
              href="/register?as=vendor"
              className="inline-flex items-center justify-center rounded-full border border-sun-400 bg-sun-400 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-lg shadow-navy-950/30 transition hover:bg-sun-500 sm:text-base"
            >
              List your business
            </Link>
            <Link
              href="/search?category=CLEANING"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-lg shadow-navy-950/30 transition hover:bg-navy-50 sm:text-base"
            >
              <SparkleIcon width={16} height={16} className="text-sun-400" /> Find a Cleaning Company
            </Link>
            <Link
              href="/search?category=LAUNDROMAT"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-lg shadow-navy-950/30 transition hover:bg-navy-50 sm:text-base"
            >
              <PinIcon width={16} height={16} className="text-sun-400" /> Find a Laundromat
            </Link>
          </div>
          <div className="mt-8 lg:mt-10">
            <HeroSearch />
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-10 grid w-full max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4">
        {MARKETPLACE.map((m) => (
          <CategoryTile key={m.key} href={m.href} title={m.title} text={m.text} />
        ))}
      </section>

      <LatestListings />
      <LatestProducts />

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
            <h2 className="text-3xl font-medium">Offer cleaning services, machines or supplies?</h2>
            <p className="mt-2 text-navy-100">Cleaning companies, laundromats, stewards, machine owners, detergent suppliers and repair technicians can all list for free.</p>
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
      <h2 className="text-lg font-medium text-navy-900">{title}</h2>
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

async function LatestProducts() {
  const products = await getLatestProducts(4);
  if (products.length === 0) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-3xl font-medium text-navy-900">Machines &amp; supplies</h2>
        <Link href="/shop" className="text-sm font-medium text-navy-600 hover:text-navy-800">
          Shop all →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
