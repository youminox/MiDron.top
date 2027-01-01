"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DRONE_COMPARATOR_MODELS,
  type DroneComparatorModel,
} from "@/lib/drone-comparator-data";
import { COMPARATOR_PRESET_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatFetchedAtES,
  pickPrimarySearchItem,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface DroneInteractiveComparatorProps {
  publishedSlugs: string[];
  standalone?: boolean;
}

const WEIGHT_LABELS: Record<string, string> = {
  all: "Todos los pesos",
  sub250: "< 250 g (Clase C0)",
  c1: "250–900 g (Clase C1)",
  c2: "> 900 g (Clase C2)",
  "fpv-indoor": "FPV / Interior",
};

const BUDGET_LABELS: Record<string, string> = {
  all: "Cualquier presupuesto",
  under100: "< 100 €/$",
  "100-250": "100 – 250 €/$",
  "250-500": "250 – 500 €/$",
  "500-1000": "500 – 1.000 €/$",
  pro: "+1.000 €/USD",
};

const CAMERA_LABELS: Record<string, string> = {
  all: "Cualquier cámara",
  "5.1K+": "5.1K / 5.4K / 8K Pro",
  "4K/60-100": "4K/60–100fps HDR",
  "4K/30": "4K/30fps",
  "2.7K": "2.7K HD",
  "1080p": "HD / FPV",
};

function getRegulationAlert(m: DroneComparatorModel): string {
  if (m.weightGrams < 250 && m.weightClass === "sub250") {
    return "España/UE (AESA): Clase C0 (<250g) sin examen complejo; sí exige registro de operador con cámara. Latam: exento de licencia pesada recreativa en la mayoría de países.";
  }
  if (m.weightClass === "fpv-indoor") {
    return "Uso recreativo en interiores o circuito controlado. Con gafas FPV en exterior, AESA/EASA requiere un observador visual (VLOS) a tu lado.";
  }
  if (m.weightClass === "c1") {
    return "España/UE (AESA): Clase C1 (250–900g) exige examen gratuito online A1/A3, registro de operador y Remote ID activo. Revisar zonas en ENAIRE Drones.";
  }
  return "España/UE (AESA): Clase C2 (>900g) requiere formación A1/A3 + certificado A2 para acercarse a entornos urbanos y Remote ID obligatorio.";
}

export default function DroneInteractiveComparator({
  publishedSlugs,
  standalone = false,
}: DroneInteractiveComparatorProps) {
  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const [weightFilter, setWeightFilter] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<string>("all");
  const [cameraFilter, setCameraFilter] = useState<string>("all");
  const [minFlightMin, setMinFlightMin] = useState<number>(0);
  const [minRangeKm, setMinRangeKm] = useState<number>(0);
  const [flyMorePack, setFlyMorePack] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "dji-mini-4-pro",
    "dji-mini-4k",
    "potensic-atom-4k",
  ]);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveByModelId, setLiveByModelId] = useState<
    Record<string, AmazonLiveProduct | null>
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
    const onPreset = (e: Event) => {
      const detail = (e as CustomEvent<{ weightFilter?: string; budgetFilter?: string }>).detail;
      if (detail?.weightFilter) setWeightFilter(detail.weightFilter);
      if (detail?.budgetFilter) setBudgetFilter(detail.budgetFilter);
    };
    window.addEventListener(COMPARATOR_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(COMPARATOR_PRESET_EVENT, onPreset);
  }, []);

  const filteredModels = useMemo(() => {
    return DRONE_COMPARATOR_MODELS.filter((m) => {
      if (weightFilter !== "all" && m.weightClass !== weightFilter) return false;
      if (budgetFilter !== "all" && m.budgetTier !== budgetFilter) return false;
      if (cameraFilter !== "all" && m.cameraRes !== cameraFilter) return false;
      if (m.realFlightMin < minFlightMin) return false;
      if (m.rangeKm < minRangeKm) return false;
      return true;
    });
  }, [weightFilter, budgetFilter, cameraFilter, minFlightMin, minRangeKm]);

  const comparedModels = useMemo(() => {
    return selectedIds
      .map((id) => DRONE_COMPARATOR_MODELS.find((m) => m.id === id))
      .filter((m): m is DroneComparatorModel => Boolean(m));
  }, [selectedIds]);

  useEffect(() => {
    if (region !== "ES" || comparedModels.length === 0) {
      setLiveByModelId({});
      return;
    }
    let cancelled = false;
    async function loadComparedLive() {
      const res = await fetchAmazonBundle({
        searchQueries: comparedModels.map((m) => m.queryES),
        country: "ES",
      });
      if (cancelled) return;
      const next: Record<string, AmazonLiveProduct | null> = {};
      for (const m of comparedModels) {
        next[m.id] = pickPrimarySearchItem(res.searches[m.queryES]);
      }
      setLiveByModelId(next);
    }
    loadComparedLive();
    return () => {
      cancelled = true;
    };
  }, [region, comparedModels]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const resetFilters = () => {
    setWeightFilter("all");
    setBudgetFilter("all");
    setCameraFilter("all");
    setMinFlightMin(0);
    setMinRangeKm(0);
  };

  const batteryMultiplier = flyMorePack ? 3 : 1;

  return (
    <section
      id="comparador"
      className={`relative z-10 scroll-mt-24 bg-[#ece0d8] ${
        standalone ? "pb-20 pt-28 sm:pt-32" : "py-16 sm:py-24"
      }`}
    >
      <div className="wrap">
        <div className="rounded-[2.25rem] border border-[#100d0c]/15 bg-[#100d0c] p-5 text-[#ece0d8] shadow-xl sm:p-11">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                Comparador Interactivo · {DRONE_COMPARATOR_MODELS.length} Modelos Reales Amazon
              </span>
              {standalone ? (
                <h1
                  className="mt-4 font-black tracking-[-0.05em] text-white"
                  style={{ fontSize: "clamp(28px, 5vw, 64px)", lineHeight: 0.94 }}
                >
                  Comparador interactivo de drones.
                </h1>
              ) : (
                <h2
                  className="mt-4 font-black tracking-[-0.05em] text-white"
                  style={{ fontSize: "clamp(28px, 5vw, 62px)", lineHeight: 0.94 }}
                >
                  Compara autonomía, cámara, alcance y peso.
                </h2>
              )}
              <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/80">
                Filtra por <strong>autonomía real con viento</strong>,{" "}
                <strong>resolución de cámara</strong>, <strong>alcance de transmisión</strong>,{" "}
                <strong>peso/normativa AESA-Latam</strong> y <strong>presupuesto</strong>.
                Selecciona hasta 3 drones para enfrentarlos cara a cara.
              </p>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full border border-white/25 px-4 py-2 font-mono text-xs font-bold text-[#ece0d8] transition-colors hover:border-[#c8101a] hover:bg-[#c8101a] hover:text-white"
            >
              Reiniciar filtros
            </button>
          </div>

          {/* 5-Axis Filter Controls */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <label className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white/8 p-4">
              <span className="font-mono text-[11px] font-bold uppercase text-[#ff9da2]">
                1. Peso y Clase Legal
              </span>
              <select
                value={weightFilter}
                onChange={(e) => setWeightFilter(e.target.value)}
                className="w-full min-w-0 rounded-xl bg-[#1a1614] px-3 py-2 text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#c8101a] sm:text-sm"
              >
                {Object.entries(WEIGHT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white/8 p-4">
              <span className="font-mono text-[11px] font-bold uppercase text-[#ff9da2]">
                2. Presupuesto
              </span>
              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="w-full min-w-0 rounded-xl bg-[#1a1614] px-3 py-2 text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#c8101a] sm:text-sm"
              >
                {Object.entries(BUDGET_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white/8 p-4">
              <span className="font-mono text-[11px] font-bold uppercase text-[#ff9da2]">
                3. Resolución Cámara
              </span>
              <select
                value={cameraFilter}
                onChange={(e) => setCameraFilter(e.target.value)}
                className="w-full min-w-0 rounded-xl bg-[#1a1614] px-3 py-2 text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#c8101a] sm:text-sm"
              >
                {Object.entries(CAMERA_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white/8 p-4">
              <span className="font-mono text-[11px] font-bold uppercase text-[#ff9da2]">
                4. Autonomía Real Mín: {minFlightMin} min
              </span>
              <input
                type="range"
                min={0}
                max={35}
                step={5}
                value={minFlightMin}
                onChange={(e) => setMinFlightMin(Number(e.target.value))}
                className="mt-2 accent-[#c8101a]"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white/8 p-4">
              <span className="font-mono text-[11px] font-bold uppercase text-[#ff9da2]">
                5. Alcance Mínimo: {minRangeKm === 0 ? "Todos" : `${minRangeKm} km`}
              </span>
              <input
                type="range"
                min={0}
                max={15}
                step={1}
                value={minRangeKm}
                onChange={(e) => setMinRangeKm(Number(e.target.value))}
                className="mt-2 accent-[#c8101a]"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-sm">
            <p className="font-mono text-xs text-[#ece0d8]/80">
              Mostrando <strong className="text-white">{filteredModels.length}</strong> drones
              compatibles · Seleccionados cara a cara:{" "}
              <strong className="text-[#ff9da2]">{comparedModels.length}/3</strong>
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#ece0d8]">
              <input
                type="checkbox"
                checked={flyMorePack}
                onChange={(e) => setFlyMorePack(e.target.checked)}
                className="h-4 w-4 accent-[#c8101a]"
              />
              <span>Simular pack Fly More (3 baterías de vuelo)</span>
            </label>
          </div>
        </div>

        {/* Side-by-Side Comparison Matrix (Up to 3 Selected Drones) */}
        {comparedModels.length > 0 && (
          <div className="mt-8 rounded-[2rem] border border-[#100d0c]/15 bg-white p-5 shadow-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="ravel-h text-2xl sm:text-3xl">
                Comparativa cara a cara ({comparedModels.length} modelos).
              </h3>
              <span className="font-mono text-xs font-bold text-[#0a2a9c]">
                {flyMorePack
                  ? "Autonomía calculada con pack de 3 baterías"
                  : "Autonomía por 1 batería (oficial vs real con viento)"}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {comparedModels.map((m) => {
                const flightPct = Math.min(100, Math.round((m.realFlightMin / 38) * 100));
                const rangePct = Math.min(100, Math.round((m.rangeKm / 20) * 100));
                const hasReview = Boolean(m.reviewSlug && publishedSet.has(m.reviewSlug));
                const live = region === "ES" ? liveByModelId[m.id] : null;
                const liveImg = live?.image_medium_url || live?.image_large_url || null;
                const showLivePrice = Boolean(
                  region === "ES" && live && live.price_display && !live.is_out_of_stock
                );
                const fetchedLabel = showLivePrice
                  ? formatFetchedAtES(live?.fetched_at)
                  : null;

                return (
                  <div
                    key={m.id}
                    className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#100d0c]/15 bg-[#faf6f3] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <span className="inline-flex rounded-full bg-[#100d0c] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                            {m.classLabel}
                          </span>
                          <h4 className="mt-2 text-xl font-black tracking-tight text-[#100d0c]">
                            {m.name}
                          </h4>
                          {showLivePrice && live && (
                            <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                              <span className="font-mono text-lg font-black text-[#c8101a]">
                                {live.price_display}
                              </span>
                              {live.list_price_display &&
                                live.list_price_display !== live.price_display && (
                                  <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                                    {live.list_price_display}
                                  </span>
                                )}
                              {live.savings_percentage && live.savings_percentage > 0 && (
                                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                              {live.in_stock && (
                                <span className="font-mono text-[10px] font-bold text-emerald-700">
                                  ✓ En stock
                                </span>
                              )}
                            </div>
                          )}
                          {region === "ES" && live?.is_out_of_stock && (
                            <span className="mt-1.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                              Temporalmente sin stock
                            </span>
                          )}
                        </div>
                        {liveImg ? (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={liveImg}
                              alt={m.name}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <span className="rounded-xl bg-[#0a2a9c]/10 px-2.5 py-1 font-mono text-[11px] font-black text-[#0a2a9c]">
                            {m.brand}
                          </span>
                        )}
                      </div>

                      <div className="mt-4 space-y-3 text-xs">
                        <div>
                          <div className="flex justify-between font-bold text-[#100d0c]">
                            <span>Autonomía real ({batteryMultiplier} bat.)</span>
                            <span>
                              {m.realFlightMin * batteryMultiplier} min (ofic.{" "}
                              {m.officialFlightMin * batteryMultiplier} min)
                            </span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#100d0c]/12">
                            <div
                              className="h-full rounded-full bg-[#c8101a]"
                              style={{ width: `${flightPct}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between font-bold text-[#100d0c]">
                            <span>Alcance máx.</span>
                            <span>{m.rangeLabel}</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#100d0c]/12">
                            <div
                              className="h-full rounded-full bg-[#0a2a9c]"
                              style={{ width: `${Math.max(8, rangePct)}%` }}
                            />
                          </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-2 border-t border-[#100d0c]/10 pt-3">
                          <div>
                            <dt className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                              Peso exacto
                            </dt>
                            <dd className="font-black text-[#100d0c]">{m.weightGrams} g</dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                              Viento máx.
                            </dt>
                            <dd className="font-black text-[#100d0c]">{m.windLevel}</dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                              Cámara y estabilización
                            </dt>
                            <dd className="font-semibold text-[#100d0c]/90">
                              {m.cameraDetail} · {m.stabilization}
                            </dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                              Sensores anticolisión
                            </dt>
                            <dd className="font-semibold text-[#100d0c]/90">{m.obstacles}</dd>
                          </div>
                        </dl>

                        <p className="rounded-2xl bg-[#0a2a9c]/[0.07] p-3 text-[11px] leading-relaxed text-[#100d0c]/85">
                          <strong className="text-[#0a2a9c]">Normativa:</strong>{" "}
                          {getRegulationAlert(m)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2.5 border-t border-[#100d0c]/10 pt-4">
                      <AmazonButton
                        queryES={m.queryES}
                        queryUS={m.queryUS}
                        asinES={live?.asin}
                        directUrlES={live?.detail_page_url}
                        regionOverride={region}
                        label={showLivePrice ? "Ver oferta en Amazon" : "Ver en Amazon"}
                      />
                      {fetchedLabel && (
                        <p className="text-center text-[10px] text-[#100d0c]/55">
                          Amazon.es · {fetchedLabel}
                        </p>
                      )}
                      {hasReview && m.reviewSlug && (
                        <Link
                          href={`/${m.reviewSlug}/`}
                          className="text-center text-xs font-black text-[#100d0c] underline decoration-[#c8101a] underline-offset-4 hover:text-[#c8101a]"
                        >
                          Leer análisis técnico completo →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Selectable Catalog Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredModels.map((m) => {
            const isSelected = selectedIds.includes(m.id);
            return (
              <div
                key={m.id}
                className={`flex min-w-0 flex-col justify-between rounded-3xl border p-5 transition-all ${
                  isSelected
                    ? "border-[#c8101a] bg-white shadow-lg ring-2 ring-[#c8101a]/25"
                    : "border-[#100d0c]/12 bg-white/85 hover:border-[#100d0c]/35"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      {m.brand} · {m.weightGrams} g
                    </span>
                    <span className="rounded-full bg-[#ece0d8] px-2 py-0.5 font-mono text-[10px] font-black text-[#100d0c]">
                      {m.classLabel.split(" ")[0]} {m.classLabel.split(" ")[1] || ""}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-lg font-black tracking-tight text-[#100d0c]">
                    {m.name}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">{m.bestFor}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] font-bold">
                    <span className="rounded-lg bg-[#ece0d8] px-2 py-0.5 text-[#100d0c]">
                      {m.cameraRes}
                    </span>
                    <span className="rounded-lg bg-[#ece0d8] px-2 py-0.5 text-[#100d0c]">
                      {m.realFlightMin}m real
                    </span>
                    <span className="rounded-lg bg-[#ece0d8] px-2 py-0.5 text-[#100d0c]">
                      {m.rangeKm >= 1 ? `${m.rangeKm} km` : `${Math.round(m.rangeKm * 1000)} m`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSelect(m.id)}
                  className={`mt-4 w-full rounded-full py-2 text-xs font-black transition-colors ${
                    isSelected
                      ? "bg-[#c8101a] text-white"
                      : "border border-[#100d0c]/20 bg-[#faf5f2] text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                  }`}
                >
                  {isSelected ? "✓ En comparativa" : "+ Comparar cara a cara"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
