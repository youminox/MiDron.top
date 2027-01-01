import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelDroneScrollFilm from "@/components/home/RavelDroneScrollFilm";
import RavelDroneShowcaseSection from "@/components/home/RavelDroneShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import DroneInteractiveComparator from "@/components/DroneInteractiveComparator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Drones, Fotografía Aérea y Comparador Interactivo`,
  description:
    "Guía especializada en español sobre drones para principiantes, aficionados y profesionales de la fotografía aérea. Comparador interactivo de autonomía, cámara 4K, alcance, peso y presupuesto con DJI, Autel, Potensic, Holy Stone y accesorios en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Drones, Fotografía Aérea y Comparador Interactivo Amazon`,
    description:
      "Compara autonomía real, cámara 4K, alcance y peso AESA/Latam en más de 28 drones reales y consulta nuestras comparativas en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué dron elegir si quiero volar sin exámenes complejos en España y Latinoamérica?",
    a: "Los drones de menos de 250 gramos (Clase C0 en Europa/AESA, como DJI Mini 4 Pro, DJI Mini 4K, DJI Flip, DJI Neo o Potensic ATOM) están exentos de los exámenes teóricos pesados de categoría abierta A1/A3. Recuerda que si incorporan cámara sí es obligatorio el registro gratuito como operador en AESA y comprobar zonas permitidas en ENAIRE Drones.",
  },
  {
    q: "¿Por qué la autonomía real de un dron es menor que los minutos anunciados por el fabricante?",
    a: "Los fabricantes miden el tiempo máximo volando a velocidad constante en condiciones sin viento y descargando la batería hasta el 0%. En uso real con rachas de viento, maniobras de cámara y aterrizando de forma segura al 20% para proteger las celdas LiPo, conviene calcular alrededor del 75% del dato oficial.",
  },
  {
    q: "¿Necesito filtros ND y una tarjeta microSD especial para grabar vídeo 4K con dron?",
    a: "Sí. Para evitar cortes de grabación en 4K/60fps a 100–150 Mbps necesitas tarjetas microSD con clasificación mínima U3 / V30 / A2 (como SanDisk Extreme o Samsung PRO Plus). Además, los filtros ND (ND8, ND16, ND32, ND64) permiten respetar la regla de los 180 grados de obturación a pleno sol para lograr fluidez cinematográfica.",
  },
  {
    q: "¿Puedo llevar mi dron y sus baterías LiPo en la cabina de un avión?",
    a: "Sí, la normativa IATA obliga a transportar TODAS las baterías de litio del dron en el equipaje de mano (nunca en la maleta facturada en bodega), descargadas idealmente al 30–50% y protegidas dentro de bolsas ignífugas LiPo Safe Bag con los contactos aislados.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Aerial Drone Film (700svh) + Fixed Rotor Rail */}
      <RavelDroneScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Flight Path Thread */}
      <RavelDroneShowcaseSection />

      {/* 3. Interactive Drone Comparator (Autonomy, Camera 4K, Range, Weight & Budget) */}
      <DroneInteractiveComparator publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon Spain Showcase (4 Star Drones from Repository Catalog) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de DJI Mini 4 Pro, Mini 4K, Flip, Neo, Air 3S, Avata 2, Potensic ATOM,
                  filtros ND, baterías, microSD V30 y maletines IP67 en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/72 line-clamp-3">
                      {item.metaDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#c8101a]">
                      Leer análisis →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Eight Specialized Drone & Aerial Photography Clusters */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora cada categoría aérea.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Desde drones ultraligeros clase C0 hasta equipos de doble cámara, vuelo FPV inmersivo,
              baterías LiPo, filtros ND y maletines estancos IP67.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => {
              const activeCount = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  data-reveal=""
                  className="group flex min-w-0 flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl" aria-hidden="true">
                        {c.icon}
                      </span>
                      <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                        {activeCount} guías
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-black tracking-[-0.03em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {c.shortName}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/75">
                      {c.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex font-mono text-xs font-bold text-[#c8101a]">
                    Entrar al hub →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides (Google Trends) */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Academia del Piloto · Tendencias y Normativa
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
                  Guías técnicas imprescindibles.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  data-reveal=""
                  className="group flex min-w-0 flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white/90 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0a2a9c]/50 hover:shadow-lg"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-[#0a2a9c]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      Guía Técnica · {art.readTime}
                    </span>
                    <h3 className="mt-3 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] transition-colors group-hover:text-[#0a2a9c]">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                      {art.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex font-mono text-[11px] font-bold text-[#0a2a9c]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Methodology & Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-white py-16 sm:py-24">
        <div className="wrap grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
              Metodología Editorial E-E-A-T
            </span>
            <h2 className="ravel-h text-4xl sm:text-5xl">
              Cómo evaluamos cada dron.
            </h2>
            <p className="text-base leading-relaxed text-[#100d0c]/82">
              En <strong>{SITE_DOMAIN}</strong> descartamos el marketing vacío. Contrastamos peso
              real en báscula con batería, tamaño real del sensor CMOS, bitrate de vídeo, resistencia
              al viento en escala Beaufort, normativa AESA/EASA y autoridades latinoamericanas, así
              como la disponibilidad real de repuestos en Amazon España y USA/Latam.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/sobre-nosotros/" className="more">
                Nuestra metodología
              </Link>
              <Link href="/carlos-eden-lingan-borja/" className="more">
                Sobre el propietario
              </Link>
            </div>
          </div>

          <div className="min-w-0 space-y-3 lg:col-span-7">
            <h3 className="ravel-h text-3xl">Preguntas frecuentes.</h3>
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#100d0c]/15 bg-[#faf6f3] p-5 open:border-[#c8101a]/50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                  <span className="min-w-0 break-words">{faq.q}</span>
                  <span className="shrink-0 text-[#c8101a] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
