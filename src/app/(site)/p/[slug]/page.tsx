import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { PinIcon } from "@/components/icons";
import { fromPrice, ksh, PRODUCT_KIND_LABEL, PRODUCT_KIND_PLURAL, priceLine } from "@/lib/catalog";
import { getProduct } from "@/lib/server";
import { JsonLd, NO_INDEX, pageMetadata } from "@/lib/seo";
import { productJsonLd } from "@/lib/structuredData";
import { OrderPanel } from "./OrderPanel";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Product not found", robots: NO_INDEX };
  const where = p.city ? ` in ${p.city}` : "";
  const by = p.vendor ? ` Sold by ${p.vendor.name}${where}.` : "";
  return pageMetadata({
    title: `${p.name} – ${PRODUCT_KIND_LABEL[p.kind]}${where}`,
    description: `${priceLine(p)}.${by} ${p.description || ""}`.trim(),
    path: `/p/${p.slug}`,
    images: p.photos,
  });
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const rental = p.kind === "RENT_MACHINE";
  const price = fromPrice(p);
  const d = p.delivery;
  const deliveryText = d.offered
    ? `${d.baseFee ? ksh(d.baseFee) : "Free"}${d.perKm ? ` + ${ksh(d.perKm)} per km` : ""}${d.radiusKm ? `, within ${d.radiusKm} km` : ""}${
        !rental && d.leadDays ? `, about ${d.leadDays} day${d.leadDays === 1 ? "" : "s"}` : ""
      }`
    : "Not offered";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <JsonLd data={productJsonLd(p)} />
      <nav className="flex items-center gap-1.5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-navy-700">
          Shop
        </Link>
        <span>/</span>
        <Link href={`/shop?kind=${p.kind}`} className="hover:text-navy-700">
          {PRODUCT_KIND_PLURAL[p.kind]}
        </Link>
        <span>/</span>
        <Link href={`/shop?kind=${p.kind}&category=${encodeURIComponent(p.category)}`} className="hover:text-navy-700">
          {p.category}
        </Link>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid aspect-[16/10] place-items-center bg-navy-50 text-7xl">
              {p.photos[0] ? (
                // Vendor-supplied URLs from any host, so a plain <img>.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photos[0]} alt={p.name} className="size-full object-cover" />
              ) : (
                <span aria-hidden>{p.kind === "DETERGENT" ? "🧴" : "🧹"}</span>
              )}
            </div>
            {p.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2 p-2 sm:grid-cols-6">
                {p.photos.slice(1).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="aspect-square w-full rounded-lg object-cover" />
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sun-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">{PRODUCT_KIND_LABEL[p.kind]}</span>
              <span className="text-sm text-slate-500">{p.category}</span>
              {p.condition && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{p.condition === "NEW" ? "New" : "Used"}</span>
              )}
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">{p.name}</h1>
            <p className="mt-2 text-2xl font-semibold text-navy-900">
              {rental && <span className="text-sm font-normal text-slate-500">from </span>}
              {ksh(price.amount)} <span className="text-sm font-normal text-slate-500">{price.per || (p.unit ? `/ ${p.unit}` : "")}</span>
            </p>
            {rental && <p className="mt-1 text-sm text-slate-600">{priceLine(p)}</p>}
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
              <PinIcon width={15} height={15} /> {p.city || "Kenya"} · sold by {p.vendor?.name ?? "a verified vendor"}
            </p>
          </div>

          <Card title="Details">
            <dl className="grid gap-3 sm:grid-cols-2">
              {p.brand && <Fact label="Brand" value={p.brand} />}
              {p.modelName && <Fact label="Model" value={p.modelName} />}
              {p.kind === "SALE_MACHINE" && <Fact label="Warranty" value={p.warrantyMonths ? `${p.warrantyMonths} months` : "None stated"} />}
              {rental && <Fact label="Refundable deposit" value={p.deposit ? ksh(p.deposit) : "None"} />}
              {!rental && <Fact label="Stock" value={p.stock > 0 ? `${p.stock} available` : "Out of stock"} />}
              <Fact label="Delivery" value={deliveryText} />
              <Fact label="Pickup" value={d.pickup ? "Available" : "Not offered"} />
            </dl>
          </Card>

          {p.description && (
            <Card title="Description">
              <p className="leading-relaxed whitespace-pre-line text-slate-700">{p.description}</p>
            </Card>
          )}

          {p.specs.length > 0 && (
            <Card title="Specifications">
              <ul className="grid gap-x-6 gap-y-2 text-sm text-slate-700 sm:grid-cols-2">
                {p.specs.map((s) => (
                  <li key={s} className="flex gap-2">
                    <span className="text-sun-500">•</span> {s}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {rental && p.rentalTerms && (
            <Card title="Rental terms">
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{p.rentalTerms}</p>
            </Card>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <OrderPanel product={p} />
        </aside>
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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}
