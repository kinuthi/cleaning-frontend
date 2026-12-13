import type { Metadata } from "next";
import { Suspense } from "react";
import { CATEGORY_PLURAL } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import type { Category } from "@/lib/types";
import { SearchView } from "./SearchView";

const CATEGORY_SEO: Record<Category, { title: string; description: string }> = {
  CLEANING: {
    title: "Cleaning companies near you – home, office, carpet & sofa cleaning",
    description:
      "Compare and book verified cleaning companies near you in Nairobi and across Kenya: house and office cleaning, carpet and sofa cleaning, fumigation and move-out cleans. See prices and reviews, pay by M-Pesa.",
  },
  LAUNDROMAT: {
    title: "Laundromats & laundry services near you – wash, fold & dry cleaning",
    description:
      "Find laundromats and laundry services near you: wash & fold by the kilo, dry cleaning, ironing, duvet and carpet washing, pick-up and delivery. Compare prices and book online.",
  },
  STEWARD: {
    title: "Cleaning stewards & mama fua near you – hire a house cleaner",
    description:
      "Hire trusted independent cleaners and mama fua near you for one-off or regular house cleaning, laundry and ironing. See ratings and rates, then book and pay by M-Pesa.",
  },
  REPAIR: {
    title: "Cleaning machine repairs near you – washers, dryers, scrubbers & vacuums",
    description:
      "Find technicians who repair washing machines, dryers, floor scrubbers, vacuums and pressure washers near you. Compare call-out rates and book a repair.",
  },
};

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const raw = (await searchParams).category;
  const category = typeof raw === "string" && raw in CATEGORY_PLURAL ? (raw as Category) : null;
  if (!category) {
    return pageMetadata({
      title: "Find cleaning services near you – cleaners, laundromats & repairs",
      description:
        "Search verified cleaning companies, laundromats, cleaning stewards and machine repair technicians near you in Kenya. Compare prices, read reviews and book online.",
      path: "/search",
    });
  }
  return pageMetadata({ ...CATEGORY_SEO[category], path: `/search?category=${category}` });
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading search…</div>}>
      <SearchView />
    </Suspense>
  );
}
