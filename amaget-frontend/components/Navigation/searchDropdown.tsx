import Link from "next/link";

type Products = {
  legacy_product_id: number | string;
  name: string;
  slug?: string;
  cat_name?: string;
};
type SearchDropDownProps = {
  query: string | undefined;
  products: Products[];
  status: "idle" | "loading" | "success" | "error";
  onSelect?: () => void;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function productHref(p: Products) {
  const slug = p.slug || slugify(p.name) || "item";
  const category = encodeURIComponent(p.cat_name || "all");
  return `/${category}/product/${slug}-${p.legacy_product_id}`;
}

export function SearchDropDown({
  query,
  products,
  status,
  onSelect,
}: SearchDropDownProps) {
  if (!query) return null;
  if (status === "idle") return null;
  if (products === undefined) return null;

  const wrapperClass =
    "absolute top-full left-0 right-0 z-50 mt-1 mx-4 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden";

  if (status === "loading") {
    return (
      <div className={wrapperClass}>
        <div className="px-3 py-4 text-center text-sm text-zinc-400">
          Searching…
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={wrapperClass}>
        <div className="px-3 py-4 text-center text-sm text-red-500">
          Something went wrong. Please try again.
        </div>
      </div>
    );
  }

  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className={wrapperClass}>
        <div className="px-3 py-4 text-center text-sm text-zinc-400">
          No results for{" "}
          <span className="font-medium text-zinc-600">{query}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <ul className="divide-y divide-zinc-100">
        {products.map((item) => (
          <li key={item.legacy_product_id}>
            <Link
              href={productHref(item)}
              onClick={onSelect}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-50"
            >
              <div className="h-8 w-8 flex-shrink-0 rounded-md bg-zinc-100" />
              <span className="text-sm font-medium text-zinc-800">
                {item.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/search?q=${encodeURIComponent(query.trim())}`}
        onClick={onSelect}
        className="block border-t border-zinc-100 bg-zinc-50 px-4 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-zinc-100"
      >
        See all results for &ldquo;{query.trim()}&rdquo;
      </Link>
    </div>
  );
}
