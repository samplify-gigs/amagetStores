"use client";
import { useState, useEffect } from "react";
import { Breadcrumbs } from "@/components-utils/category-card/Breadcrumbs";
import { EmptyState } from "@/components-utils/category-card/emptystate";
import { FilterGroup } from "@/components-utils/category-card/filter-group";
import { ProductSkeleton } from "@/components-utils/category-card/product-skeleton";
import { ProductCard } from "@/components-utils/category-card/productcards";
import Link from "next/link";
import {
  FILTERS,
  CATBRAND as BRAND,
  TRENDING,
  CategoriesForSidebar,
  allowedCategories,
} from "@/db/mock";
import { ChevronRight } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { CategPagination } from "@/components-utils/Paginatiom/Categ-Pagination";
import NotFound from "@/app/not-found";
import { CategorySidebar } from "@/components-utils/category-card/category-sidebar";

type CategProdProps = {
  id: string;
  legacy_product_id: string;
  name: string;
  slug: string;
  price: number;
  total_count: string;
  url: string;
};

export default function CategoryPage() {
  const [selected, setSelected] = useState({});
  const [loading, setLoading] = useState(true);
  const [categProducts, setCategProducts] = useState<CategProdProps[] | null>(
    null,
  );

  const resolveParams = useParams<{ category: string }>();
  const { category } = resolveParams;
  const cleanCategory = category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "");

  const categoryId = allowedCategories[cleanCategory];

  const activeFilterCount = Object.values(selected).flat().length;
  const searchParams = useSearchParams();

  const pageSize = 20;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const offset = (currentPage - 1) * pageSize;
  const firstProduct = categProducts?.[0];
  const totalCount = firstProduct?.total_count ?? 0;
  const numTotalCount = Number(totalCount);
  const totalPage = Math.ceil(numTotalCount / pageSize);
  const urlHome = process.env.NEXT_PUBLIC_BASEURL;

  useEffect(() => {
    async function fetchCategproducts() {
      try {
        const result = await fetch(`${urlHome}/category/pagination`, {
          method: "POST",
          headers: {
            "content-Type": "application/json",
          },
          body: JSON.stringify({ categoryId, offset }),
        });

        const res = await result.json();

        setCategProducts(res.categoryProducts);
      } catch (err) {
        console.error("fetch category products failed:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchCategproducts();
  }, [offset, urlHome]);

  if (!(cleanCategory in allowedCategories)) {
    return (
      <>
        <NotFound />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans">
      {/* HEADER  */}
      <div className="bg-white border-b border-gray-100 ">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-4 lg:py-6 mt-5">
          <div className="mb-2 mt-3">
            <Breadcrumbs category={category} />
          </div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[20px] sm:text-[24px] lg:text-[28px] font-bold tracking-tight">
              {category}
            </h1>
            <span className="text-[12px] sm:text-[13px] text-gray-400 font-medium">
              {categProducts?.[0].total_count ?? 0} products
            </span>
          </div>
        </div>
      </div>

      {/* ============ BODY ============ */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex gap-6">
        {/* ---- Desktop sidebar ---- */}
        <CategorySidebar>
          {/* Filters for lg */}

          <div className="border-t border-gray-100 pt-1">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">
                Filters
              </h2>
              {activeFilterCount > 0 && (
                <button
                  className="text-[11px] font-medium"
                  style={{ color: BRAND }}
                >
                  Reset
                </button>
              )}
            </div>
            {/**
               * 
               *  {Object.entries(FILTERS).map(([group, options]) => (
                <FilterGroup key={group} title={group} options={options} />
              ))}
               */}
          </div>
        </CategorySidebar>
      </div>

      {/* ---- Main content ---- */}
      <main className="flex-1 w-full">
        {loading ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          </>
        ) : categProducts?.length === 0 ? (
          <p>empty items</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 lg:gap-3 xl:gap-4">
            {categProducts?.map((p) => (
              <ProductCard key={p.id} p={p} category={cleanCategory} />
            ))}
          </div>
        )}

        {/* Pagination  */}
        {categProducts && categProducts.length > 0 && (
          <CategPagination currentPage={currentPage} totalPage={totalPage} />
        )}
      </main>
    </div>
  );
}
