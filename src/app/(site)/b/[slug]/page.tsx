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
import { CATEGORY_PLURAL, ksh, PRICE_UNIT_LABEL } from "@/lib/catalog";
import { ListingReviews, Stars } from "@/components/commerce/Reviews";
import { BookCard } from "./BookCard";
import { getBusiness, getNearbyBusinesses } from "@/lib/server";
import { JsonLd, NO_INDEX, pageMetadata } from "@/lib/seo";
import { businessJsonLd } from "@/lib/structuredData";

const GOOD_TO_KNOW: Record<Business["category"], string> = {
  CLEANING: "Ask whether they bring their own equipment and cleaning products.",
  LAUNDROMAT: "Ask about pick-up & delivery and turnaround time for your load.",
  STEWARD: "Agree on hours, tasks and whether supplies are included before they start.",
  REPAIR: "Share the machine brand, model and fault so they can bring the right parts.",
};
import type { Business } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/b/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBusiness(slug);
  if (!b) return { title: "Business not found", robots: NO_INDEX };
  const where = b.city ? ` in ${b.city}` : "";
  const services = (b.offerings?.filter((o) => o.active).map((o) => o.name) ?? b.services).slice(0, 4);
  const rating = b.rating && b.rating.count > 0 ? ` Rated ${b.rating.overall.toFixed(1)}/5 from ${b.rating.count} review${b.rating.count === 1 ? "" : "s"}.` : "";
  const price = b.fromPrice ? ` Prices from ${ksh(b.fromPrice)}.` : "";
  const intro = b.description || `${b.name} is a ${CATEGORY_LABEL[b.category].toLowerCase()}${where}.`;
  return pageMetadata({
    title: `${b.name} – ${CATEGORY_LABEL[b.category]}${where}`,
    description: `${intro}${services.length ? ` Services: ${services.join(", ")}.` : ""}${price}${rating} ${b.address}`,
    path: `/b/${b.slug}`,
    images: b.photos,
  });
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

  return (
    <div className="pb-24 lg:pb-0">
      <JsonLd data={businessJsonLd(b)} />
      {/* ---------- Hero ---------- */}
      <section className="hero-gradient px-4 pb-10 pt-6 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="flex items-center gap-1.5 text-sm text-navy-100" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href={`/search?category=${b.category}`} className="hover:text-white">
              {CATEGORY_PLURAL[b.category]}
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
                {b.rating && b.rating.count > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">
                    <Stars value={b.rating.overall} size={12} /> {b.rating.overall.toFixed(1)} ({b.rating.count})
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
            {b.bookable ? (
              <>
                <Fact icon={<SparkleIcon />} label="Prices from" value={b.fromPrice ? ksh(b.fromPrice) : "See services"} />
                <Fact icon={<CheckBadgeIcon />} label="Jobs completed" value={`${b.completedJobs} through the app`} />
              </>
            ) : (
              <>
                <Fact icon={<PhoneIcon />} label="Phone" value={b.phone ? prettyPhone(b.phone) : "—"} />
                <Fact icon={<WhatsAppIcon />} label="WhatsApp" value={b.whatsapp ? prettyPhone(b.whatsapp) : "Same as phone"} />
              </>
            )}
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

          {b.offerings.length > 0 && (
            <Card title="Services & prices" id="services">
              <ul className="divide-y divide-slate-100">
                {b.offerings.map((o) => (
                  <li key={o.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <span>
                      <span className="block font-medium text-slate-900">{o.name}</span>
                      {o.description && <span className="block text-sm text-slate-600">{o.description}</span>}
                      <span className="block text-xs text-slate-500">
                        {[
                          o.minQuantity > 1 ? `Minimum ${o.minQuantity} ${PRICE_UNIT_LABEL[o.unit].plural}` : "",
                          o.durationMinutes && (o.unit === "JOB" || o.unit === "VISIT") ? `About ${Math.round(o.durationMinutes / 6) / 10} h` : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="text-right">
                        <span className="block font-semibold text-navy-900">{ksh(o.price)}</span>
                        <span className="block text-xs text-slate-500">{PRICE_UNIT_LABEL[o.unit].per}</span>
                      </span>
                      {b.bookable && (
                        <Link
                          href={`/b/${b.slug}/book?s=${o.id}`}
                          className="rounded-lg border border-navy-200 px-3 py-1.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
                        >
                          Book
                        </Link>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {b.profile && (b.profile.skills.length > 0 || b.profile.experienceYears) && (
            <Card title={b.category === "REPAIR" ? "Technician profile" : "About the steward"}>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {b.profile.experienceYears !== undefined && <ProfileRow label="Experience" value={`${b.profile.experienceYears} year${b.profile.experienceYears === 1 ? "" : "s"}`} />}
                {b.profile.languages.length > 0 && <ProfileRow label="Languages" value={b.profile.languages.join(", ")} />}
                <ProfileRow label="Cleaning supplies" value={b.profile.bringsSupplies ? "Brings own supplies" : "Uses the customer's supplies"} />
                {b.profile.coverageKm > 0 && <ProfileRow label="Travels up to" value={`${b.profile.coverageKm} km`} />}
                {b.profile.skills.length > 0 && <ProfileRow label="Skills" value={b.profile.skills.join(", ")} />}
              </dl>
            </Card>
          )}

          {b.offerings.length === 0 && (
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
          )}

          <Card title="Reviews">
            <ListingReviews slug={b.slug} />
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
              {b.bookable ? (
                <>
                  <li>• Book and pay here: your money is held until you confirm the job is done.</li>
                  <li>• Their phone number is shared with you once your booking is paid.</li>
                  <li>• Cancel for free up to 24 hours before; later cancellations get a partial refund.</li>
                </>
              ) : (
                <>
                  <li>• You deal with {b.name} directly: agree on price, time and payment with them.</li>
                  <li>• Mention you found them on this site when you call or message.</li>
                </>
              )}
              <li>• {GOOD_TO_KNOW[b.category]}</li>
            </ul>
          </Card>
        </div>

        {/* ---------- Sidebar ---------- */}
        <aside className="lg:sticky lg:top-20 lg:self-start" id="book">
          {b.bookable ? (
            <BookCard business={b} />
          ) : (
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
          )}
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

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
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

function Card({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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
