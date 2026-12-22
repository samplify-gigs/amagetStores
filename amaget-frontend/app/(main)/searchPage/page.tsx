"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CategorySidebar } from "@/components-utils/category-card/category-sidebar";
import { ProductSkeleton } from "@/components-utils/category-card/product-skeleton";
import { ProductCard } from "@/components-utils/category-card/productcards";
import { CategPagination } from "@/components-utils/Paginatiom/Categ-Pagination";
import {
  fetchSearchResults,
  type SearchProduct,
} from "@/Helper-functions/searchProducts";

const PAGE_SIZE = 20; // must match PAGE_SIZE in the backend service

type State = { status: "loading" | "error" | "done"; items: SearchProduct[] };

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-6 py-14 text-center">
      <p className="text-base font-semibold text-gray-900">{title}</p>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-gray-500">{text}</p>
      <Link
        href="/"
        className="mt-5 inline-block text-sm font-semibold text-primary hover:underline"
      >
        Continue shopping
      </Link>
    </div>
  );
}

function SearchResults({ q, page }: { q: string; page: number }) {
  const [state, setState] = useState<State>({
    status: q ? "loading" : "done",
    items: [],
  });
  const [retry, setRetry] = useState(0);
  const offset = (page - 1) * PAGE_SIZE;

  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();

    fetchSearchResults(q, offset, controller.signal)
      .then((items) => setState({ status: "done", items }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("search results failed:", err);
        setState({ status: "error", items: [] });
      });

    return () => controller.abort();
  }, [q, offset, retry]);

  const total = Number(state.items[0]?.total_count ?? 0);
  const totalPage = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans">
      {/* HEADER (same structure as the category page) */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-4 lg:py-6 mt-5">
          <nav
            aria-label="Breadcrumb"
            className="mb-2 mt-3 text-[12px] text-gray-400"
          >
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-gray-600">Search</span>
          </nav>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="text-[20px] sm:text-[24px] lg:text-[28px] font-bold tracking-tight">
              {q ? <>Results for &ldquo;{q}&rdquo;</> : "Search"}
            </h1>
            {state.status === "done" && q && (
              <span className="text-[12px] sm:text-[13px] text-gray-400 font-medium">
                {total} {total === 1 ? "product" : "products"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* BODY: sidebar on the left (lg+), results on the right */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex gap-6">
        <CategorySidebar />

        <main className="flex-1 w-full min-w-0">
          {!q ? (
            <Notice
              title="What are you looking for?"
              text="Type a product name in the search bar and press Enter."
            />
          ) : state.status === "loading" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : state.status === "error" ? (
            <div className="rounded-xl border border-gray-100 bg-white px-6 py-14 text-center">
              <p className="text-base font-semibold text-gray-900">
                We couldn&apos;t load the results
              </p>
              <p className="mt-1.5 text-sm text-gray-500">
                Something went wrong. Please try again.
              </p>
              <button
                type="button"
                onClick={() => {
                  setState({ status: "loading", items: [] });
                  setRetry((r) => r + 1);
                }}
                className="mt-5 h-10 cursor-pointer rounded-full bg-primary px-6 text-sm font-semibold text-secondary transition hover:opacity-90"
              >
                Try again
              </button>
            </div>
          ) : state.items.length === 0 ? (
            <Notice
              title={`No results for “${q}”`}
              text="Check the spelling, or try a shorter or more general search."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 lg:gap-3 xl:gap-4">
                {state.items.map((p) => (
                  <ProductCard
                    key={p.id}
                    p={p}
                    category={p.cat_name ?? "all"}
                  />
                ))}
              </div>
              <CategPagination currentPage={page} totalPage={totalPage} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // key = remount when the query or page changes, so the skeleton shows again
  // and an old page's products never flash under a new search.
  return <SearchResults key={`${q}|${page}`} q={q} page={page} />;
}

// useSearchParams needs a Suspense boundary on a static route like /search
export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  );
}
