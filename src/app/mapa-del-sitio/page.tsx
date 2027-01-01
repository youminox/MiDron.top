import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio — ${SITE_DOMAIN}`,
  description: `Índice completo de categorías, herramientas interactivas y artículos publicados activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap space-y-10">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Índice HTML Completo · Rastreo Limpio
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(28px, 5vw, 62px)", lineHeight: 0.94 }}
          >
            Mapa del sitio.
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#ece0d8]/80">
            Acceso directo a todas las secciones principales, categorías temáticas y los{" "}
            <strong>{published.length} artículos publicados activos</strong> en {SITE_DOMAIN}.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="min-w-0 rounded-3xl border border-[#100d0c]/15 bg-white p-6">
            <h2 className="ravel-h text-2xl">Páginas Principales y Legales.</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#100d0c]">
              <li>
                <Link href="/" className="hover:text-[#c8101a]">
                  Portada · {SITE_DOMAIN}
                </Link>
              </li>
              <li>
                <Link href="/comparador-drones/" className="hover:text-[#c8101a]">
                  Comparador Interactivo de Drones
                </Link>
              </li>
              <li>
                <Link href="/guias/" className="hover:text-[#c8101a]">
                  Archivo General de Guías y Comparativas
                </Link>
              </li>
              <li>
                <Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a]">
                  CARLOS EDEN LINGAN BORJA — Propietario y Fundador
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros/" className="hover:text-[#c8101a]">
                  Sobre Nosotros y Metodología Editorial
                </Link>
              </li>
              <li>
                <Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a]">
                  Aviso de Afiliados de Amazon
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="hover:text-[#c8101a]">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a]">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="hover:text-[#c8101a]">
                  Aviso Legal y Contacto
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-3xl border border-[#100d0c]/15 bg-white p-6">
            <h2 className="ravel-h text-2xl">Categorías (Hubs Temáticos).</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#100d0c]">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((c) => {
            const list = published.filter((a) => a.cluster === c.id);
            if (list.length === 0) return null;
            return (
              <div
                key={c.id}
                className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="ravel-h text-2xl">
                    <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                      {c.name}.
                    </Link>
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#c8101a]">
                    {list.length} artículos activos
                  </span>
                </div>
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((art) => (
                    <li key={art.slug} className="text-sm">
                      <Link
                        href={`/${art.slug}/`}
                        className="font-semibold text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
