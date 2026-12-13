/**
 * schema.org structured data, so search engines can show rich results
 * (business details, star ratings, prices, breadcrumbs, a site search box).
 */
import { CATEGORY_PLURAL, fromPrice, PRICE_UNIT_LABEL, PRODUCT_KIND_PLURAL } from "./catalog";
import { CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME, SITE_URL } from "./config";
import { CATEGORY_LABEL } from "./links";
import { absoluteUrl, SITE_DESCRIPTION } from "./seo";
import type { Business, Category, Product } from "./types";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

/** Home page: who runs the site, and the search box Google can show under the result. */
export function siteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/logo.png"),
      description: SITE_DESCRIPTION,
      email: CONTACT_EMAIL,
      telephone: CONTACT_PHONE,
      areaServed: { "@type": "Country", name: "Kenya" },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: CONTACT_PHONE,
        email: CONTACT_EMAIL,
        areaServed: "KE",
        availableLanguage: ["English", "Swahili"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": SITE_ID,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-KE",
      publisher: { "@id": ORG_ID },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

const BUSINESS_TYPE: Record<Category, string> = {
  CLEANING: "HomeAndConstructionBusiness",
  LAUNDROMAT: "DryCleaningOrLaundry",
  STEWARD: "LocalBusiness",
  REPAIR: "HomeAndConstructionBusiness",
};

const DAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** A listing page: address, map pin, hours, services with prices and the review score. */
export function businessJsonLd(b: Business) {
  const url = absoluteUrl(`/b/${b.slug}`);
  const offerings = (b.offerings ?? []).filter((o) => o.active);
  const weekly = b.availability?.weekly ?? [];

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": BUSINESS_TYPE[b.category],
    "@id": `${url}#business`,
    name: b.name,
    url,
    description: b.description || `${b.name} – ${CATEGORY_LABEL[b.category]}${b.city ? ` in ${b.city}` : ""}.`,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.address,
      ...(b.city ? { addressLocality: b.city } : {}),
      addressCountry: "KE",
    },
    geo: { "@type": "GeoCoordinates", latitude: b.lat, longitude: b.lng },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`,
    areaServed: b.city || "Kenya",
    currenciesAccepted: "KES",
    paymentAccepted: "M-Pesa, Credit Card",
  };

  if (b.photos.length) data.image = b.photos.slice(0, 6);
  if (b.phone) data.telephone = b.phone;
  if (b.email) data.email = b.email;
  if (b.website) data.sameAs = [b.website];
  if (b.fromPrice) data.priceRange = `From KSh ${b.fromPrice.toLocaleString("en-KE")}`;
  if (b.services.length) data.knowsAbout = b.services;

  if (weekly.length) {
    data.openingHoursSpecification = weekly.map((w) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAME[w.day]}`,
      opens: w.open,
      closes: w.close,
    }));
  }

  if (b.rating && b.rating.count > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(b.rating.overall.toFixed(1)),
      reviewCount: b.rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (offerings.length) {
    data.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: `${b.name} services`,
      itemListElement: offerings.map((o) => ({
        "@type": "Offer",
        price: o.price,
        priceCurrency: "KES",
        availability: "https://schema.org/InStock",
        url: b.bookable ? absoluteUrl(`/b/${b.slug}/book?s=${o.id}`) : url,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: o.price,
          priceCurrency: "KES",
          unitText: PRICE_UNIT_LABEL[o.unit]?.noun ?? o.unit.toLowerCase(),
        },
        itemOffered: {
          "@type": "Service",
          name: o.name,
          ...(o.description ? { description: o.description } : {}),
          serviceType: CATEGORY_LABEL[b.category],
          provider: { "@id": `${url}#business` },
        },
      })),
    };
  }

  return [
    data,
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: CATEGORY_PLURAL[b.category], path: `/search?category=${b.category}` },
      { name: b.name, path: `/b/${b.slug}` },
    ]),
  ];
}

/** A product page: price, stock, condition and seller. */
export function productJsonLd(p: Product) {
  const url = absoluteUrl(`/p/${p.slug}`);
  const price = fromPrice(p);
  const rental = p.kind === "RENT_MACHINE";
  const inStock = rental ? p.units > 0 : p.stock > 0;

  const offer: Record<string, unknown> = {
    "@type": "Offer",
    url,
    price: price.amount,
    priceCurrency: "KES",
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    ...(p.vendor ? { seller: { "@type": "Organization", name: p.vendor.name } } : {}),
  };
  if (!rental && p.condition) {
    offer.itemCondition = p.condition === "USED" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition";
  }
  if (rental && price.per) {
    offer.priceSpecification = {
      "@type": "UnitPriceSpecification",
      price: price.amount,
      priceCurrency: "KES",
      unitText: price.per.replace("/ ", ""),
    };
  }

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    url,
    description: p.description || `${p.name} – ${PRODUCT_KIND_PLURAL[p.kind]}`,
    category: p.category,
    offers: offer,
  };
  if (p.photos.length) data.image = p.photos.slice(0, 6);
  if (p.brand) data.brand = { "@type": "Brand", name: p.brand };
  if (p.modelName) data.model = p.modelName;

  return [
    data,
    breadcrumbJsonLd([
      { name: "Shop", path: "/shop" },
      { name: PRODUCT_KIND_PLURAL[p.kind], path: `/shop?kind=${p.kind}` },
      { name: p.name, path: `/p/${p.slug}` },
    ]),
  ];
}
