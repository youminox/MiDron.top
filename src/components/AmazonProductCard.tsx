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
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  regionOverride?: AmazonRegion;
  liveItem?: AmazonLiveProduct | null;
  liveAlternatives?: AmazonLiveProduct[];
  liveVariations?: AmazonLiveVariation[];
  managedByParent?: boolean;
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  regionOverride,
  liveItem: externalLiveItem,
  liveAlternatives: externalAlternatives,
  liveVariations: externalVariations,
  managedByParent = false,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveProduct | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveProduct[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonLiveVariation[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (regionOverride) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionOverride]);

  const region = regionOverride ?? detectedRegion;

  // Standalone fallback fetch if used outside AmazonLiveComparisonBlock
  useEffect(() => {
    if (managedByParent || region !== "ES") return;
    let cancelled = false;

    async function loadStandalone() {
      const res = await fetchAmazonBundle({
        asins: product.asinES ? [product.asinES] : [],
        searchQueries: product.queryES ? [product.queryES] : [],
        variationAsin: product.asinES,
        country: "ES",
      });
      if (cancelled) return;
      const byAsin = product.asinES ? res.items[product.asinES.toUpperCase()] : null;
      const searchHits = product.queryES ? res.searches[product.queryES] : [];
      const primary = byAsin || pickPrimarySearchItem(searchHits);
      setSelfLiveItem(primary);
      setSelfAlternatives(pickInStockAlternatives(searchHits, primary?.asin, 2));
      if (res.variations.length > 1) {
        setSelfVariations(res.variations);
      } else if (primary?.asin && !product.asinES) {
        const vRes = await fetchAmazonVariations(primary.asin, "ES");
        if (!cancelled && vRes.variations.length > 1) {
          setSelfVariations(vRes.variations);
        }
      }
    }

    loadStandalone();
    return () => {
      cancelled = true;
    };
  }, [managedByParent, region, product.asinES, product.queryES]);

  const baseLiveItem = managedByParent ? externalLiveItem ?? null : selfLiveItem;
  const alternatives = useMemo(() => {
    const raw = managedByParent ? externalAlternatives || [] : selfAlternatives;
    return raw.filter((a) => a.in_stock && !a.is_out_of_stock);
  }, [managedByParent, externalAlternatives, selfAlternatives]);

  const variations = useMemo(() => {
    const raw = managedByParent ? externalVariations || [] : selfVariations;
    return raw.length > 1 ? raw : [];
  }, [managedByParent, externalVariations, selfVariations]);

  const activeVariation = useMemo(() => {
    if (region !== "ES" || variations.length <= 1 || !selectedVariationAsin) return null;
    return variations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [region, variations, selectedVariationAsin]);

  // Reset broken image state when active image changes
  const activeImageUrl =
    region === "ES"
      ? activeVariation?.image_url ||
        baseLiveItem?.image_large_url ||
        baseLiveItem?.image_medium_url ||
        null
      : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  // Strict Hybrid Compliance: ONLY show live price/discount/stock in ES when Creators API returned live data
  const isESLive = region === "ES" && Boolean(baseLiveItem || activeVariation);
  const priceDisplay = isESLive
    ? activeVariation?.price_display ?? baseLiveItem?.price_display ?? null
    : null;
  const listPriceDisplay = isESLive
    ? activeVariation?.list_price_display ?? baseLiveItem?.list_price_display ?? null
    : null;
  const savingsPercentage = isESLive
    ? activeVariation?.savings_percentage ?? baseLiveItem?.savings_percentage ?? null
    : null;
  const inStock = isESLive
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(baseLiveItem?.in_stock)
    : false;
  const isOutOfStock = isESLive
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(baseLiveItem?.is_out_of_stock)
    : false;
  const directUrlES = isESLive
    ? activeVariation?.detail_page_url || baseLiveItem?.detail_page_url || null
    : null;
  const fetchedAtLabel = isESLive ? formatFetchedAtES(baseLiveItem?.fetched_at) : null;

  const showLivePriceBlock = Boolean(isESLive && priceDisplay && !isOutOfStock);
  const showListPrice = Boolean(
    showLivePriceBlock && listPriceDisplay && listPriceDisplay !== priceDisplay
  );

  return (
    <article
      data-reveal=""
      className="group min-w-0 overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white/90 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-start">
        {/* White-framed HD Product Image (ES Live) or Clean Technical Fallback */}
        <a
          href={
            region === "ES" && directUrlES && /amazon\.es/i.test(directUrlES)
              ? directUrlES
              : buildAmazonAffiliateUrl(
                  {
                    queryES: product.queryES,
                    queryUS: product.queryUS,
                    asinES: product.asinES,
                    asinUS: product.asinUS,
                  },
                  region
                )
          }
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          aria-label={`Ver ${product.name} en Amazon`}
          className="relative flex aspect-square w-full max-w-[180px] items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-inner sm:max-w-none"
        >
          {activeImageUrl && !imgFailed ? (
            <img
              src={activeImageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-center text-[#100d0c]/45">
              <svg
                viewBox="0 0 64 64"
                className="h-11 w-11 text-[#100d0c]/30"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="16" cy="18" r="8" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="48" cy="18" r="8" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="16" cy="46" r="8" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="48" cy="46" r="8" stroke="currentColor" strokeWidth="2.5" />
                <path d="M21 23L43 41M43 23L21 41" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <rect x="26" y="22" width="12" height="20" rx="5" fill="#100d0c" fillOpacity="0.2" />
              </svg>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                {product.category || "Amazon"}
              </span>
            </div>
          )}

          {showLivePriceBlock && savingsPercentage && savingsPercentage > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-black text-white shadow-sm">
              -{savingsPercentage}%
            </span>
          )}
        </a>

        {/* Header Info + Live ES Price/Stock Block */}
        <div className="flex min-w-0 flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rankIndex === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                    #{rankIndex + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex break-words rounded-2xl bg-[#c8101a]/12 px-3 py-1 font-mono text-[11px] font-bold uppercase leading-snug tracking-wider text-[#c8101a] sm:rounded-full">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && inStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
              </div>

              <h3 className="break-words text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-[26px]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para: {product.bestFor}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              {showLivePriceBlock && (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-2xl font-black tracking-tight text-[#100d0c]">
                    {priceDisplay}
                  </span>
                  {showListPrice && (
                    <span className="font-mono text-sm font-semibold text-[#100d0c]/45 line-through">
                      {listPriceDisplay}
                    </span>
                  )}
                  {savingsPercentage && savingsPercentage > 0 && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-black text-white">
                      -{savingsPercentage}%
                    </span>
                  )}
                </div>
              )}

              <AmazonButton
                queryES={product.queryES}
                queryUS={product.queryUS}
                asinES={activeVariation?.asin || baseLiveItem?.asin || product.asinES}
                asinUS={product.asinUS}
                directUrlES={directUrlES}
                regionOverride={region}
                label={showLivePriceBlock ? "Ver oferta en Amazon" : "Ver en Amazon"}
              />
            </div>
          </div>

          {/* Interactive GetVariations Selector (ES Live only when variations > 1) */}
          {region === "ES" && variations.length > 1 && (
            <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                Versiones y packs disponibles en Amazon.es:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isSelected = activeVariation?.asin === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() =>
                        setSelectedVariationAsin(isSelected ? null : v.asin)
                      }
                      className={`max-w-full break-words rounded-2xl border px-3 py-1 text-left text-xs font-bold transition-colors sm:rounded-full ${
                        isSelected
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && !v.is_out_of_stock && (
                        <span className="ml-1.5 font-mono opacity-85">
                          · {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-Stock Amber Alert + Automatic In-Stock Alternatives (ES Live) */}
          {region === "ES" && isOutOfStock && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
                <span>⚠</span>
                <span>Temporalmente sin stock en Amazon España</span>
              </p>
              {alternatives.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-amber-900/85">
                    Alternativas disponibles ahora mismo en stock:
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {alternatives.map((alt) => (
                      <a
                        key={alt.asin}
                        href={
                          alt.detail_page_url ||
                          buildAmazonAffiliateUrl({ queryES: product.queryES, asinES: alt.asin }, "ES")
                        }
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex min-w-0 items-center gap-2.5 rounded-xl border border-amber-200 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <img
                            src={alt.image_medium_url || alt.image_large_url || ""}
                            alt={alt.title || "Alternativa en stock"}
                            loading="lazy"
                            className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-0.5"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold leading-snug text-[#100d0c]">
                            {alt.title || alt.asin}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#100d0c]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-xs text-amber-900/80">
                  Comprueba directamente en Amazon si hay otros vendedores o packs disponibles.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.flightTime || product.cameraSpec || product.rangeSpec || product.weightClass) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.weightClass && (
            <span className="break-words rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Peso: {product.weightClass}
            </span>
          )}
          {product.cameraSpec && (
            <span className="break-words rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Cámara: {product.cameraSpec}
            </span>
          )}
          {product.flightTime && (
            <span className="break-words rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Vuelo: {product.flightTime}
            </span>
          )}
          {product.rangeSpec && (
            <span className="break-words rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Alcance: {product.rangeSpec}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="break-words rounded-2xl border border-[#100d0c]/12 bg-[#faf6f3] px-3.5 py-1.5 text-xs font-semibold leading-snug text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="min-w-0 rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="shrink-0 font-black text-[#0a2a9c]">✓</span>
                    <span className="min-w-0 break-words">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="min-w-0 rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="shrink-0 font-black text-[#c8101a]">–</span>
                    <span className="min-w-0 break-words">{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-[11px] leading-snug text-[#100d0c]/60">
          {showLivePriceBlock && fetchedAtLabel
            ? `Precio y disponibilidad en Amazon.es actualizados el ${fetchedAtLabel} (sujetos a cambios).`
            : "Enlace directo geolocalizado · Comprueba disponibilidad y precio actualizado en Amazon."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeVariation?.asin || baseLiveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          directUrlES={directUrlES}
          regionOverride={region}
          label="Comprobar oferta"
        />
      </div>
    </article>
  );
}
