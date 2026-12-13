import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getBusiness } from "@/lib/server";
import { BookingFlow } from "./BookingFlow";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBusiness(slug);
  return { title: b ? `Book ${b.name}` : "Business not found", robots: { index: false } };
}

export default function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
      <Book params={params} />
    </Suspense>
  );
}

async function Book({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = await getBusiness(slug);
  if (!b) notFound();
  if (!b.bookable) redirect(`/b/${slug}`);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Link href={`/b/${b.slug}`} className="text-sm font-medium text-navy-700 hover:underline">
        ← Back to {b.name}
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Book {b.name}</h1>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading…</p>}>
        <BookingFlow business={b} />
      </Suspense>
    </div>
  );
}
