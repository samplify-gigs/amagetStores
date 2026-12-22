export type SearchProduct = {
  id: string;
  legacy_product_id: string;
  name: string;
  slug: string;
  price: number;
  cat_name: string | null;
  url: string;
  total_count: string;
};


export async function fetchSearchResults(
  searchQuery: string,
  offset: number,
  signal?: AbortSignal,
): Promise<SearchProduct[]> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASEURL}/global-item-search/search-results`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ searchQuery, offset }),
      signal,
    },
  );

  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  const data = await res.json();
  return data.searchProducts ?? [];
}
