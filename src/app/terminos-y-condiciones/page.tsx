import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso del sitio web ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosYCondicionesPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Términos y Condiciones.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Última actualización: 28 de diciembre de 2026 · {SITE_DOMAIN}
          </p>
        </header>

        <div className="space-y-5 break-words rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 text-[16px] leading-relaxed text-[#100d0c]/90 sm:p-8">
          <h2 className="ravel-h text-2xl">1. Titularidad y aceptación.</h2>
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}, {LEGAL_OWNER.email}), implica la aceptación de los presentes
            términos y condiciones.
          </p>

          <h2 className="ravel-h text-2xl">2. Naturaleza informativa y normativa aeronáutica.</h2>
          <p>
            Todas las guías, comparativas técnicas, cálculos orientativos de autonomía y resúmenes
            sobre normativa AESA, EASA, AFAC, Aerocivil, ANAC o DGAC publicados en {SITE_DOMAIN}{" "}
            tienen carácter estrictamente informativo. El piloto es siempre responsable único de
            verificar la regulación vigente, zonas restringidas (como ENAIRE Drones) y requisitos de
            seguro antes de cada despegue.
          </p>

          <h2 className="ravel-h text-2xl">3. Precios y disponibilidad en tiendas de terceros.</h2>
          <p>
            Los precios orientativos mostrados en nuestras tablas y en el comparador interactivo
            pueden variar en cualquier momento en Amazon España o Amazon USA/Latam. Las condiciones
            finales de compra, envío, garantía y devoluciones corresponden exclusivamente al vendedor
            y a Amazon.
          </p>
        </div>
      </div>
    </section>
  );
}
