import { urlHome } from "@/db/mock";

export type RelatedProduct = {
  id: string;
  name: string;
  price: string;
  legacy_product_id: string;
  slug: string;
  cat_name: string | null;
  url: string | null;
};

// Same request style as the product details fetch (POST, JSON body)
export async function fetchRelatedProducts(
  legacyProductId: number,
  signal?: AbortSignal,
): Promise<RelatedProduct[]> {
  const res = await fetch(`${urlHome}/products/related`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ legacyProductId }),
    signal,
  });

  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  return res.json();
}
