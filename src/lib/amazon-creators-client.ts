import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_SEARCHES_PER_BUNDLE = 6;
const MAX_ASINS_PER_BUNDLE = 10;
const REQUEST_TIMEOUT_MS = 8500;
const MEMORY_TTL_MS = 15 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function postAmazonProducts<T>(payload: Record<string, unknown>, dedupKey: string): Promise<T | null> {
  const existing = inFlightRequests.get(dedupKey);
  if (existing) {
    return (await existing) as T | null;
  }

  const reqPromise = (async (): Promise<T | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inFlightRequests.delete(dedupKey);
    }
  })();

  inFlightRequests.set(dedupKey, reqPromise);
  return reqPromise;
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = req.country === "US" ? "US" : "ES";

  // Strict hybrid compliance: live pricing/stock only for ES marketplace.
  if (country !== "ES") {
    return {
      live: false,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const partnerTag = req.partnerTag || AMAZON_TAG_ES;
  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );
  const cleanVarAsin =
    req.variationAsin && ASIN_RE.test(req.variationAsin.trim().toUpperCase())
      ? req.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];
  let firstReason: string | undefined;

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const cached = getCached(itemCache, `${country}:${partnerTag}:${asin}`);
    if (cached) {
      items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const cached = getCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`);
    if (cached) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVarAsin = "";
  if (cleanVarAsin) {
    const cachedVar = getCached(variationCache, `${country}:${partnerTag}:${cleanVarAsin}`);
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVarAsin = cleanVarAsin;
    }
  }

  if (missingAsins.length > 0 || missingQueries.length > 0 || needVarAsin) {
    const asinChunks = missingAsins.length > 0 ? chunkArray(missingAsins, MAX_ASINS_PER_BUNDLE) : [[]];
    const queryChunks =
      missingQueries.length > 0 ? chunkArray(missingQueries, MAX_SEARCHES_PER_BUNDLE) : [[]];
    const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

    const calls = Array.from({ length: totalCalls }, (_, idx) => {
      const batchAsins = asinChunks[idx] || [];
      const batchQueries = queryChunks[idx] || [];
      const batchVarAsin = idx === 0 ? needVarAsin : "";

      const payload: Record<string, unknown> = {
        action: "bundle",
        country,
        partner_tag: partnerTag,
      };
      if (batchAsins.length > 0) payload.asins = batchAsins;
      if (batchQueries.length > 0) payload.search_queries = batchQueries;
      if (batchVarAsin) payload.variation_asin = batchVarAsin;

      const dedupKey = `bundle:${country}:${partnerTag}:${batchAsins.join(",")}|${batchQueries.join("||")}|${batchVarAsin}`;
      return postAmazonProducts<{
        ok?: boolean;
        live?: boolean;
        reason?: string;
        items?: Record<string, AmazonLiveProduct>;
        searches?: Record<string, AmazonLiveProduct[]>;
        dimensions?: string[];
        variations?: AmazonLiveVariation[];
      }>(payload, dedupKey);
    });

    const responses = await Promise.all(calls);
    for (const data of responses) {
      if (!data?.ok) continue;
      if (!firstReason && data.reason) firstReason = data.reason;

      if (data.items && typeof data.items === "object") {
        for (const [asin, prod] of Object.entries(data.items)) {
          if (prod?.asin) {
            items[asin] = prod;
            setCached(itemCache, `${country}:${partnerTag}:${asin}`, prod);
          }
        }
      }

      if (data.searches && typeof data.searches === "object") {
        for (const [q, arr] of Object.entries(data.searches)) {
          if (Array.isArray(arr)) {
            searches[q] = arr;
            setCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`, arr);
            for (const p of arr) {
              if (p?.asin) {
                setCached(itemCache, `${country}:${partnerTag}:${p.asin}`, p);
              }
            }
          }
        }
      }

      if (Array.isArray(data.variations) && data.variations.length > 0 && needVarAsin) {
        dimensions = Array.isArray(data.dimensions) ? data.dimensions : [];
        variations = data.variations;
        setCached(variationCache, `${country}:${partnerTag}:${needVarAsin}`, {
          dimensions,
          variations,
        });
      }
    }
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    live: hasAnyLive,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAnyLive ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[]; live: boolean }> {
  if (country !== "ES") {
    return { dimensions: [], variations: [], live: false };
  }
  const cleanAsin = asin.trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { dimensions: [], variations: [], live: false };
  }

  const cacheKey = `${country}:${partnerTag}:${cleanAsin}`;
  const cached = getCached(variationCache, cacheKey);
  if (cached) {
    return {
      dimensions: cached.dimensions,
      variations: cached.variations,
      live: cached.variations.length > 0,
    };
  }

  const data = await postAmazonProducts<{
    ok?: boolean;
    live?: boolean;
    dimensions?: string[];
    variations?: AmazonLiveVariation[];
  }>(
    {
      action: "variations",
      country,
      partner_tag: partnerTag,
      variation_asin: cleanAsin,
    },
    `variations:${cacheKey}`
  );

  const dims = Array.isArray(data?.dimensions) ? data.dimensions : [];
  const vars = Array.isArray(data?.variations) ? data.variations : [];
  setCached(variationCache, cacheKey, { dimensions: dims, variations: vars });
  return { dimensions: dims, variations: vars, live: vars.length > 0 };
}

export function pickPrimarySearchItem(
  results: AmazonLiveProduct[] | undefined
): AmazonLiveProduct | null {
  if (!results || results.length === 0) return null;
  return results.find((r) => r.in_stock && !r.is_out_of_stock) || results[0] || null;
}

export function pickInStockAlternatives(
  results: AmazonLiveProduct[] | undefined,
  excludeAsin?: string | null,
  limit = 2
): AmazonLiveProduct[] {
  if (!results || results.length === 0) return [];
  return results
    .filter(
      (r) =>
        r.in_stock &&
        !r.is_out_of_stock &&
        (!excludeAsin || r.asin !== excludeAsin)
    )
    .slice(0, limit);
}

export function formatFetchedAtES(isoString?: string | null): string | null {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}
