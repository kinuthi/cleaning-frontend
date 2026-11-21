import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BusinessCard, CategoryBadge } from "@/components/BusinessCard";
import { ContactButtons, MobileContactBar } from "@/components/ContactButtons";
import { CheckBadgeIcon, ClockIcon, PhoneIcon, PinIcon, SparkleIcon, WhatsAppIcon } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { SingleLocationMap } from "@/components/maps";
import { CATEGORY_LABEL, directionsLink, prettyPhone } from "@/lib/links";
import { getBusiness, getNearbyBusinesses } from "@/lib/server";
import type { Business } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/b/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBusiness(slug);
  if (!b) return { title: "Business not found" };
  return {
    title: `${b.name} – ${CATEGORY_LABEL[b.category]}${b.city ? ` in ${b.city}` : ""}`,
    description: b.description || `${b.name}: ${b.services.join(", ")}. ${b.address}`,
    openGraph: b.photos[0] ? { images: [b.photos[0]] } : undefined,
  };
}

export default function BusinessPage({ params }: PageProps<"/b/[slug]">) {
  return (
    <Suspense fallback={<BusinessSkeleton />}>
      <BusinessDetails params={params} />
    </Suspense>
  );
}

async function BusinessDetails({ params }: Pick<PageProps<"/b/[slug]">, "params">) {
  const { slug } = await params;
  const b = await getBusiness(slug);
  if (!b) notFound();

  const isLaundromat = b.category === "LAUNDROMAT";

  return (
    <div className="pb-24 lg:pb-0">
      {/* ---------- Hero ---------- */}
      <section className="hero-gradient px-4 pb-10 pt-6 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="flex items-center gap-1.5 text-sm text-navy-100" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href={`/search?category=${b.category}`} className="hover:text-white">
              {isLaundromat ? "Laundromats" : "Cleaning companies"}
            </Link>
            {b.city && (
              <>
                <span>/</span>
                <span>{b.city}</span>
              </>
            )}
          </nav>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/20">
              {b.photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.photos[0]} alt="" className="size-full object-cover" />
              ) : (
                <LogoMark size={56} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={b.category} />
                {b.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">
                    <CheckBadgeIcon width={14} height={14} className="text-sun-400" /> Verified business
                  </span>
                )}
                {b.featured && (
                  <span className="rounded-full bg-sun-400 px-2.5 py-0.5 text-xs font-medium text-navy-950">Featured</span>
                )}
              </div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{b.name}</h1>
              <p className="mt-2 flex items-start gap-1.5 text-navy-100">
                <PinIcon className="mt-0.5 shrink-0" /> {b.address}
              </p>
            </div>
          </div>

          {/* Quick facts */}
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            <Fact icon={<ClockIcon />} label="Opening hours" value={b.hours || "Contact for hours"} />
            <Fact icon={<PhoneIcon />} label="Phone" value={prettyPhone(b.phone)} />
            <Fact
              icon={<WhatsAppIcon />}
              label="WhatsApp"
              value={b.whatsapp ? prettyPhone(b.whatsapp) : "Same as phone"}
            />
          </dl>
        </div>
      </section>

      {/* ---------- Body ---------- */}
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {b.photos.length > 1 && (
            <Card title="Photos">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {b.photos.map((src) => (
                  // Owner-supplied URLs from any host, so a plain <img> instead of next/image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt={b.name} className="aspect-video w-full rounded-lg object-cover" />
                ))}
              </div>
            </Card>
          )}

          <Card title={`About ${b.name}`}>
            <p className="whitespace-pre-line leading-relaxed text-slate-700">
              {b.description || `${b.name} is a ${CATEGORY_LABEL[b.category].toLowerCase()} in ${b.city || "your area"}.`}
            </p>
          </Card>

          <Card title="Services offered">
            {b.services.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {b.services.map((s) => (
                  <li key={s} className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-2.5 text-sm text-navy-900">
                    <SparkleIcon width={14} height={14} className="shrink-0 text-sun-500" />
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Contact the business to ask what they offer.</p>
            )}
          </Card>

          <Card title="Location">
            <SingleLocationMap point={{ lat: b.lat, lng: b.lng }} title={b.name} className="h-72" />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-700">{b.address}</p>
              <a
                href={directionsLink(b)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-navy-700 hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>
          </Card>

          <Card title="Good to know">
            <ul className="space-y-2 text-sm text-slate-700">
              <li>• You deal with {b.name} directly: agree on price, time and payment with them.</li>
              <li>• Mention you found them on this site when you call or message.</li>
              {isLaundromat ? (
                <li>• Ask about pick-up &amp; delivery and turnaround time for your load.</li>
              ) : (
                <li>• Ask whether they bring their own equipment and cleaning products.</li>
              )}
            </ul>
          </Card>
        </div>

        {/* ---------- Sidebar ---------- */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-medium text-slate-900">Contact {b.name}</h2>
            <p className="mt-1 text-sm text-slate-500">Reach them directly. No booking fees.</p>
            <div className="mt-4">
              <ContactButtons business={b} trackView />
            </div>
            {(b.email || b.website) && (
              <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
                {b.email && (
                  <a href={`mailto:${b.email}`} className="block text-navy-700 hover:underline">
                    ✉ {b.email}
                  </a>
                )}
                {b.website && (
                  <a
                    href={b.website}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="block text-navy-700 hover:underline"
                  >
                    🌐 {b.website.replace(/^https?:\/\//, "")}
                  </a>
                )}
              </div>
            )}
          </div>
          <p className="mt-3 px-1 text-xs text-slate-500">
            Own this business?{" "}
            <Link href="/login" className="text-navy-700 underline">
              Log in to update it
            </Link>
          </p>
        </aside>
      </div>

      <Nearby business={b} />
      <MobileContactBar business={b} />
    </div>
  );
}

async function Nearby({ business }: { business: Business }) {
  const nearby = await getNearbyBusinesses(business.lat, business.lng, business.id, 3);
  if (nearby.length === 0) return null;
  return (
    <section className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-medium text-navy-900">Also nearby</h2>
          <Link
            href={`/search?lat=${business.lat}&lng=${business.lng}&near=${encodeURIComponent(business.city || business.name)}`}
            className="text-sm font-medium text-navy-600 hover:text-navy-800"
          >
            See more →
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {nearby.map((n) => (
            <BusinessCard key={n.id} business={n} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sun-400 text-navy-950">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs text-navy-100">{label}</dt>
        <dd className="truncate font-medium">{value}</dd>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-medium text-navy-900">{title}</h2>
      {children}
    </section>
  );
}

function BusinessSkeleton() {
  return (
    <>
      <div className="hero-gradient h-72" />
      <div className="mx-auto grid w-full max-w-6xl animate-pulse gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="h-40 rounded-xl bg-white" />
          <div className="h-40 rounded-xl bg-white" />
        </div>
        <div className="h-64 rounded-xl bg-white" />
      </div>
    </>
  );
}
