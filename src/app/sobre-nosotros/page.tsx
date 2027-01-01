import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Conoce cómo investigamos, evaluamos y comparamos drones, cámaras aéreas, baterías, filtros ND y accesorios en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(28px, 5vw, 58px)", lineHeight: 0.94 }}
          >
            Cómo investigamos y evaluamos cada dron.
          </h1>
          <p className="mt-4 text-base text-[#ece0d8]/80">
            {SITE_DOMAIN} es una publicación independiente en español propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicada a drones, fotografía aérea y accesorios verificados en
            Amazon España y USA/Latinoamérica.
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 shadow-sm text-[17px] leading-[1.7] text-[#100d0c]/90 sm:p-8">
          <h2 className="ravel-h text-3xl">1. Criterios técnicos reales (sin cifras infladas).</h2>
          <p>
            Muchos drones económicos prometen &ldquo;cámara 4K&rdquo; o &ldquo;35 minutos de vuelo&rdquo; que en
            la práctica resultan en vídeo 1080p interpolado o baterías de 15 minutos reales con
            viento. En cada análisis de {SITE_DOMAIN} contrastamos el tamaño físico del sensor CMOS,
            el bitrate real en tarjeta microSD, la presencia de estabilizador mecánico de 3 ejes
            frente a EIS electrónico, el peso exacto de despegue (MTOM) y la resistencia al viento en
            escala Beaufort.
          </p>

          <h2 className="ravel-h text-3xl">2. Enfoque normativo España (AESA/EASA) y Latam.</h2>
          <p>
            Separamos con claridad los drones sub-250 gramos (Clase C0 en Europa) de los modelos C1
            y C2, explicando siempre cuándo se requiere registro de operador, examen online A1/A3,
            identificación remota (Remote ID) o consulta previa en ENAIRE Drones y normativas
            equivalentes en México (AFAC), Colombia (Aerocivil), Argentina (ANAC), Chile y Perú
            (DGAC).
          </p>

          <h2 className="ravel-h text-3xl">3. Independencia comercial y contacto.</h2>
          <p>
            Ningún fabricante paga por aparecer mejor posicionado en nuestros rankings ni por alterar
            los puntos débiles señalados en cada modelo. Nuestro trabajo se financia mediante
            publicidad programática y comisiones de Amazon Afiliados sin sobrecoste para el lector.
            Para correcciones técnicas o sugerencias escribe a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
