import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad, protección de datos y cookies de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaDePrivacidadPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Política de Privacidad.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Última actualización: 28 de diciembre de 2026 · Titular: {LEGAL_OWNER.name}
          </p>
        </header>

        <div className="space-y-5 break-words rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 text-[16px] leading-relaxed text-[#100d0c]/90 sm:p-8">
          <h2 className="ravel-h text-2xl">1. Responsable del tratamiento.</h2>
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="ravel-h text-2xl">2. Datos recopilados y finalidad.</h2>
          <p>
            {SITE_DOMAIN} no exige registro de cuenta para leer sus guías ni utilizar el comparador
            interactivo de drones. Cuando utilizas voluntariamente nuestro asistente de chat en
            línea, almacenamos el texto de la consulta y un identificador técnico anónimo de sesión
            exclusivamente para responder tus dudas y mejorar la precisión de nuestras guías.
            También medimos de forma agregada los clics salientes a enlaces de productos para
            mantener actualizado nuestro catálogo de comparativas.
          </p>

          <h2 className="ravel-h text-2xl">3. Publicidad (Google AdSense) y Amazon Afiliados.</h2>
          <p>
            Este sitio web utiliza servicios de terceros como Google AdSense y el Programa de
            Afiliados de Amazon (Amazon.es y Amazon.com), los cuales pueden emplear cookies o
            identificadores técnicos conforme a sus propias políticas de privacidad para mostrar
            anuncios relevantes o atribuir compras realizadas tras visitar Amazon desde nuestros
            enlaces.
          </p>

          <h2 className="ravel-h text-2xl">4. Derechos del usuario.</h2>
          <p>
            Puedes ejercer tus derechos de acceso, rectificación, supresión o limitación enviando una
            solicitud por correo electrónico a{" "}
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
