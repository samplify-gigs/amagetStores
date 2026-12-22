"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchRelatedProducts,
  type RelatedProduct,
} from "@/Helper-functions/fetch-relatedProducts";
import { PriceFormatter } from "@/Helper-functions/price";

type State = { status: "loading" | "error" | "done"; items: RelatedProduct[] };

// ONE width per breakpoint (no w-full anywhere else):
//   mobile  -> fixed 152px cards in a scroller (about 2.3 visible)
//   sm / md -> a little wider, still scrolling
//   lg+     -> the scroller becomes a 4-column grid; cards fill their cell
const cardWidth =
  "block w-[9.5rem] shrink-0 snap-start sm:w-44 md:w-48 lg:w-full lg:min-w-0";

function RelatedSkeleton() {
  return (
    <div
      className={`${cardWidth} animate-pulse rounded-xl border border-gray-100 bg-white lg:rounded-2xl`}
      aria-hidden="true"
    >
      <div className="aspect-square rounded-t-xl bg-gray-100" />
      <div className="space-y-2 p-2.5 sm:p-3 lg:p-5">
        <div className="h-3 w-full rounded bg-gray-100" />
        <div className="h-3 w-2/3 rounded bg-gray-100" />
        <div className="h-4 w-1/3 rounded bg-gray-100" />
      </div>
    </div>
  );
}

// Mount this with key={legacyProductId} so it starts fresh for every product.
export function RelatedProducts({
  legacyProductId,
}: {
  legacyProductId: number;
}) {
  const [state, setState] = useState<State>({ status: "loading", items: [] });

  // Runs once per product (the effect only depends on the product id)
  useEffect(() => {
    const controller = new AbortController();

    fetchRelatedProducts(legacyProductId, controller.signal)
      .then((items) => setState({ status: "done", items }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("couldn't fetch related products:", err);
        setState({ status: "error", items: [] });
      });

    return () => controller.abort();
  }, [legacyProductId]);

  return (
    // pb-24 on mobile keeps the last row clear of the sticky Add to Cart bar
    <section
      aria-labelledby="related-heading"
      className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 sm:pb-12 lg:px-8 xl:max-w-6xl"
    >
      <h2
        id="related-heading"
        className="text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl"
      >
        You may also like
      </h2>

      {state.status === "error" && (
        <p className="mt-3 text-sm text-gray-500">
          We couldn&apos;t load recommendations right now.
        </p>
      )}

      {state.status === "loading" && (
        <div className="-mx-4 mt-4 flex gap-3 overflow-hidden px-4 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:mt-6 lg:grid lg:grid-cols-4 lg:gap-6 lg:px-0">
          {[0, 1, 2, 3].map((i) => (
            <RelatedSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Nothing is rendered below the heading when there are no matches */}
      {state.status === "done" && state.items.length > 0 && (
        <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:mt-6 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0">
          {state.items.map((item) => (
            <Link
              key={item.id}
              href={`/${item.cat_name}/product/${item.slug}-${item.legacy_product_id}`}
              className={`${cardWidth} group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] lg:rounded-2xl`}
            >
              <div className="aspect-square overflow-hidden bg-gray-50">
                {item.url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.name}
                    loading="lazy"
                    className="size-full object-contain p-2 transition-transform duration-300 group-hover:scale-105 sm:p-3 lg:p-6"
                  />
                )}
              </div>
              <div className="p-2.5 sm:p-3 lg:p-5">
                {/* line-clamp + min-h keep every card the same height */}
                <h3 className="line-clamp-2 min-h-8 text-xs font-medium leading-4 text-gray-900 sm:min-h-10 sm:text-sm sm:leading-5 lg:min-h-12 lg:text-base lg:leading-6">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-sm font-bold text-primary sm:text-base lg:mt-3 lg:text-xl">
                  ₦{PriceFormatter(item.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}