"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatFetchedAtES,
  pickInStockAlternatives,
  pickPrimarySearchItem,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  compact?: boolean;
  showRanks?: boolean;
}

export default function AmazonLiveComparisonBlock({
  products,
  compact = false,
  showRanks = true,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveItemsByIndex, setLiveItemsByIndex] = useState<
    Record<number, AmazonLiveProduct | null>
  >({});
  const [alternativesByIndex, setAlternativesByIndex] = useState<
    Record<number, AmazonLiveProduct[]>
  >({});
  const [variationsByIndex, setVariationsByIndex] = useState<
    Record<number, AmazonLiveVariation[]>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setLiveItemsByIndex({});
      setAlternativesByIndex({});
      setVariationsByIndex({});
      return;
    }

    let cancelled = false;

    async function loadBundle() {
      const asins = products
        .map((p) => p.asinES)
        .filter((a): a is string => Boolean(a));
      const queries = products
        .map((p) => p.queryES)
        .filter((q): q is string => Boolean(q));
      const primaryAsin = products[0]?.asinES;

      const res = await fetchAmazonBundle({
        asins,
        searchQueries: queries,
        variationAsin: primaryAsin,
        country: "ES",
      });
      if (cancelled) return;

      const nextItems: Record<number, AmazonLiveProduct | null> = {};
      const nextAlts: Record<number, AmazonLiveProduct[]> = {};
      const nextVars: Record<number, AmazonLiveVariation[]> = {};

      products.forEach((prod, idx) => {
        const byAsin = prod.asinES ? res.items[prod.asinES.toUpperCase()] : null;
        const searchHits = prod.queryES ? res.searches[prod.queryES] : [];
        const primary = byAsin || pickPrimarySearchItem(searchHits);
        nextItems[idx] = primary;
        nextAlts[idx] = pickInStockAlternatives(searchHits, primary?.asin, 2);
      });

      if (res.variations.length > 1) {
        nextVars[0] = res.variations;
      }

      setLiveItemsByIndex(nextItems);
      setAlternativesByIndex(nextAlts);
      setVariationsByIndex(nextVars);

      // If primary product resolved an ASIN via search (not hardcoded), fetch variations lazily
      const resolvedFirstAsin = nextItems[0]?.asin;
      if (resolvedFirstAsin && res.variations.length <= 1) {
        const vRes = await fetchAmazonVariations(resolvedFirstAsin, "ES");
        if (!cancelled && vRes.variations.length > 1) {
          setVariationsByIndex((prev) => ({ ...prev, 0: vRes.variations }));
        }
      }
    }

    loadBundle();
    return () => {
      cancelled = true;
    };
  }, [region, products]);

  const anyESLivePrice = useMemo(() => {
    if (region !== "ES") return false;
    return Object.values(liveItemsByIndex).some(
      (item) => Boolean(item && item.price_display && !item.is_out_of_stock)
    );
  }, [region, liveItemsByIndex]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const item of Object.values(liveItemsByIndex)) {
      if (item?.fetched_at) return formatFetchedAtES(item.fetched_at);
    }
    return null;
  }, [region, liveItemsByIndex]);

  if (!products || products.length === 0) return null;

  return (
    <div className="min-w-0 space-y-5">
      {/* Toolbar: Region Indicator + Cards/Table View Toggle */}
      {products.length >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#100d0c]/12 bg-white/80 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#100d0c]/80">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                anyESLivePrice ? "bg-emerald-500" : "bg-[#c8101a]"
              }`}
            />
            <span>
              {region === "ES"
                ? anyESLivePrice
                  ? "Catálogo sincronizado en directo con Amazon España (EUR)"
                  : "Enlaces directos a Amazon España"
                : "Enlaces directos geolocalizados a Amazon USA / Latam"}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Cambiar vista de productos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#f5ede7] p-1 text-xs font-black"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        </div>
      )}

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {products.map((prod, idx) => (
            <AmazonProductCard
              key={prod.name}
              product={prod}
              rankIndex={showRanks ? idx : undefined}
              compact={compact}
              regionOverride={region}
              liveItem={liveItemsByIndex[idx] ?? null}
              liveAlternatives={alternativesByIndex[idx] || []}
              liveVariations={variationsByIndex[idx] || []}
              managedByParent
            />
          ))}
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-[#100d0c]/15 bg-white shadow-sm sm:rounded-3xl">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  Especificaciones Clave
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                {anyESLivePrice && (
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    Amazon.es
                  </th>
                )}
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {products.map((prod, idx) => {
                const live = region === "ES" ? liveItemsByIndex[idx] : null;
                const imgUrl = live?.image_medium_url || live?.image_large_url || null;
                const showPrice = Boolean(
                  region === "ES" && live && live.price_display && !live.is_out_of_stock
                );
                const directHref =
                  region === "ES" && live?.detail_page_url && /amazon\.es/i.test(live.detail_page_url)
                    ? live.detail_page_url
                    : buildAmazonAffiliateUrl(
                        {
                          queryES: prod.queryES,
                          queryUS: prod.queryUS,
                          asinES: live?.asin || prod.asinES,
                          asinUS: prod.asinUS,
                        },
                        region
                      );

                return (
                  <tr key={prod.name} className="align-middle hover:bg-[#faf6f3]">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <a
                          href={directHref}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-1"
                        >
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={prod.name}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="font-mono text-[10px] font-black text-[#100d0c]/45">
                              #{idx + 1}
                            </span>
                          )}
                        </a>
                        <div>
                          {prod.badge && (
                            <span className="inline-block rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                              {prod.badge}
                            </span>
                          )}
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#100d0c]/80">
                      <div className="space-y-1">
                        {prod.weightClass && (
                          <p>
                            <strong>Peso:</strong> {prod.weightClass}
                          </p>
                        )}
                        {prod.cameraSpec && (
                          <p>
                            <strong>Cámara:</strong> {prod.cameraSpec}
                          </p>
                        )}
                        {prod.flightTime && (
                          <p>
                            <strong>Vuelo:</strong> {prod.flightTime}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/80">
                      {prod.bestFor}
                    </td>

                    {anyESLivePrice && (
                      <td className="px-4 py-4">
                        {showPrice && live ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-base font-black text-[#100d0c]">
                                {live.price_display}
                              </span>
                              {live.savings_percentage && live.savings_percentage > 0 && (
                                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                            </div>
                            {live.list_price_display &&
                              live.list_price_display !== live.price_display && (
                                <p className="font-mono text-xs text-[#100d0c]/45 line-through">
                                  {live.list_price_display}
                                </p>
                              )}
                            {live.in_stock && (
                              <span className="inline-block font-mono text-[10px] font-bold text-emerald-700">
                                ✓ En stock
                              </span>
                            )}
                          </div>
                        ) : live?.is_out_of_stock ? (
                          <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                            Sin stock
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-[#100d0c]/55">
                            Ver en Amazon.es
                          </span>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-4">
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={live?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        directUrlES={live?.detail_page_url}
                        regionOverride={region}
                        label="Ver oferta"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {anyESLivePrice && latestFetchedAt && (
            <p className="border-t border-[#100d0c]/10 bg-[#faf6f3] px-4 py-2.5 text-[11px] text-[#100d0c]/65">
              Precios y disponibilidad de Amazon España actualizados el {latestFetchedAt} (sujetos
              a cambios en Amazon.es).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
