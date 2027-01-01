import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular legal y canales oficiales de contacto de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso Legal y Contacto.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Identificación del titular de {SITE_DOMAIN}
          </p>
        </header>

        <div className="space-y-5 break-words rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 text-[16px] leading-relaxed text-[#100d0c]/90 sm:p-8">
          <ul className="space-y-2 rounded-2xl bg-[#faf5f2] p-5 text-sm">
            <li>
              <strong>Dominio:</strong> {SITE_DOMAIN} ({SITE_URL})
            </li>
            <li>
              <strong>Titular y Propietario:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>

          <h2 className="ravel-h text-2xl">Propiedad intelectual.</h2>
          <p>
            Los textos, análisis comparativos, estructura visual, código fuente y gráficos originales
            de {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Las marcas comerciales de fabricantes
            citadas (DJI, Autel Robotics, Potensic, Holy Stone, FIMI, HOVERAir, BetaFPV, Freewell,
            PGYTECH, SanDisk, Samsung, Lexar, Lykus, entre otras) pertenecen a sus respectivos
            titulares y se mencionan únicamente con fines informativos y comparativos.
          </p>
        </div>
      </div>
    </section>
  );
}
