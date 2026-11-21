import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-sm font-medium text-navy-600">404</p>
        <h1 className="mt-2 text-3xl font-medium text-navy-900">Page not found</h1>
        <p className="mt-2 text-slate-600">This listing may have been removed or is waiting for approval.</p>
        <Link href="/search" className="mt-6 rounded-lg bg-navy-700 px-5 py-2.5 font-medium text-white hover:bg-navy-800">
          Find businesses
        </Link>
      </main>
      <Footer />
    </>
  );
}
