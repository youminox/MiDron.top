"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  buildAmazonAffiliateUrl,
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

interface ShowcaseDroneItem {
  id: string;
  name: string;
  badge: string;
  specs: string;
  bestFor: string;
  reviewSlug: string;
  queryES: string;
  queryUS: string;
}

const FEATURED_DRONES: ShowcaseDroneItem[] = [
  {
    id: "dji-mini-4-pro",
    name: "DJI Mini 4 Pro (RC 2)",
    badge: "Rey Sub-250g · C0",
    specs: "249 g · 4K/60fps HDR 10-bit · Sensores 360°",
    bestFor: "Creadores exigentes que buscan máxima seguridad y vídeo vertical nativo sin examen.",
    reviewSlug: "dji-mini-4-pro-opiniones-analisis",
    queryES: "DJI Mini 4 Pro Fly More Combo RC 2",
    queryUS: "DJI Mini 4 Pro Fly More Combo RC 2",
  },
  {
    id: "dji-mini-4k",
    name: "DJI Mini 4K",
    badge: "Calidad-Precio · C0",
    specs: "246 g · 4K/30fps · Gimbal 3 ejes · OcuSync O2",
    bestFor: "El primer dron 4K real más equilibrado para principiantes y viajes.",
    reviewSlug: "dji-mini-4k-analisis-opiniones",
    queryES: "DJI Mini 4K dron",
    queryUS: "DJI Mini 4K drone",
  },
  {
    id: "dji-air-3s",
    name: "DJI Air 3S",
    badge: "Doble Cámara Pro · C1",
    specs: "CMOS 1\" + Tele 70 mm · LiDAR nocturno · 45 min",
    bestFor: "Fotografía aérea de paisaje, atardeceres y producciones semiprofesionales.",
    reviewSlug: "dji-air-3s-analisis-opiniones",
    queryES: "DJI Air 3S Fly More Combo",
    queryUS: "DJI Air 3S Fly More Combo",
  },
  {
    id: "potensic-atom-4k",
    name: "Potensic ATOM 4K",
    badge: "Mejor Alternativa DJI",
    specs: "249 g · Sensor Sony 4K · Gimbal mecánico 3 ejes",
    bestFor: "Alternativa fiable sub-250g con gran relación valor-equipamiento en Amazon.",
    reviewSlug: "potensic-atom-4k-gimbal-3-ejes",
    queryES: "Potensic ATOM dron 4K gimbal 3 ejes",
    queryUS: "Potensic ATOM 3-axis gimbal 4K drone",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveProduct | null>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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
    if (region !== "ES") {
      setLiveMap({});
      return;
    }
    let cancelled = false;
    async function load() {
      const res = await fetchAmazonBundle({
        searchQueries: FEATURED_DRONES.map((d) => d.queryES),
        country: "ES",
      });
      if (cancelled) return;
      const next: Record<string, AmazonLiveProduct | null> = {};
      for (const d of FEATURED_DRONES) {
        next[d.id] = pickPrimarySearchItem(res.searches[d.queryES]);
      }
      setLiveMap(next);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [region]);

  const fetchedAtLabel = useMemo(() => {
    if (region !== "ES") return null;
    for (const item of Object.values(liveMap)) {
      if (item?.fetched_at) return formatFetchedAtES(item.fetched_at);
    }
    return null;
  }, [region, liveMap]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-20"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Selección Estrella · {region === "ES" ? "Amazon España" : "Amazon USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              Los 4 drones más buscados.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#100d0c]/80">
              Nuestros modelos de referencia en sub-250g (Clase C0), fotografía aérea con sensor de
              1 pulgada y mejor alternativa calidad-precio, conectados con stock real en Amazon.
            </p>
          </div>
          <Link href="/comparador-drones/" className="more">
            Comparar +28 modelos
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DRONES.map((drone) => {
            const live = region === "ES" ? liveMap[drone.id] : null;
            const imgUrl =
              region === "ES" && !failedImages[drone.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const showLivePrice = Boolean(
              region === "ES" && live && live.price_display && !live.is_out_of_stock
            );
            const directHref =
              region === "ES" && live?.detail_page_url && /amazon\.es/i.test(live.detail_page_url)
                ? live.detail_page_url
                : buildAmazonAffiliateUrl(
                    {
                      queryES: drone.queryES,
                      queryUS: drone.queryUS,
                      asinES: live?.asin,
                    },
                    region
                  );

            return (
              <article
                key={drone.id}
                data-reveal=""
                className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#100d0c]/15 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div>
                  <a
                    href={directHref}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/8 bg-white p-4"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={drone.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [drone.id]: true }))
                        }
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#100d0c]/35">
                        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
                          <circle cx="16" cy="18" r="8" stroke="currentColor" strokeWidth="2.5" />
                          <circle cx="48" cy="18" r="8" stroke="currentColor" strokeWidth="2.5" />
                          <circle cx="16" cy="46" r="8" stroke="currentColor" strokeWidth="2.5" />
                          <circle cx="48" cy="46" r="8" stroke="currentColor" strokeWidth="2.5" />
                          <path
                            d="M21 23L43 41M43 23L21 41"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="font-mono text-[10px] font-bold uppercase">
                          {drone.badge}
                        </span>
                      </div>
                    )}

                    {showLivePrice && live?.savings_percentage && live.savings_percentage > 0 && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-black text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                  </a>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                      {drone.badge}
                    </span>
                    {showLivePrice && live?.in_stock && (
                      <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                    {region === "ES" && live?.is_out_of_stock && (
                      <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                        Sin stock
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-xl font-black tracking-[-0.03em] text-[#100d0c]">
                    {drone.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] font-bold text-[#0a2a9c]">
                    {drone.specs}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {drone.bestFor}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-[#100d0c]/10 pt-4">
                  {showLivePrice && live && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-2xl font-black text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display &&
                        live.list_price_display !== live.price_display && (
                          <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                            {live.list_price_display}
                          </span>
                        )}
                    </div>
                  )}

                  <AmazonButton
                    queryES={drone.queryES}
                    queryUS={drone.queryUS}
                    asinES={live?.asin}
                    directUrlES={live?.detail_page_url}
                    regionOverride={region}
                    label={showLivePrice ? "Ver oferta" : "Ver en Amazon"}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />

                  <Link
                    href={`/${drone.reviewSlug}/`}
                    className="block text-center font-mono text-[11px] font-bold text-[#100d0c]/75 underline decoration-[#c8101a]/50 underline-offset-4 hover:text-[#c8101a]"
                  >
                    Leer análisis completo →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {region === "ES" && fetchedAtLabel && (
          <p className="mt-5 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon España actualizados el {fetchedAtLabel} (sujetos a
            cambios en Amazon.es). Como Afiliado de Amazon, MiDron.top obtiene ingresos por las
            compras adscritas que cumplen los requisitos aplicables.
          </p>
        )}
      </div>
    </section>
  );
}
