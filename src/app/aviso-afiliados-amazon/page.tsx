import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Declaración de cumplimiento del Programa de Afiliados de Amazon para ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosAmazonPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso de Afiliados de Amazon.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Transparencia comercial · {SITE_DOMAIN}
          </p>
        </header>

        <div className="space-y-5 break-words rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 text-[16px] leading-relaxed text-[#100d0c]/90 sm:p-8">
          <p className="rounded-2xl border-l-4 border-[#c8101a] bg-[#faf5f2] p-5 font-bold text-[#100d0c]">
            En calidad de Afiliado de Amazon, {SITE_DOMAIN} (propiedad de {LEGAL_OWNER.name}) obtiene
            ingresos por las compras adscritas que cumplen los requisitos aplicables.
          </p>

          <p>
            <strong>{SITE_DOMAIN}</strong> participa en el Programa de Afiliados de Amazon EU
            (Amazon.es) y en el Programa de Asociados de Amazon Services LLC (Amazon.com), programas
            de publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener
            comisiones por publicidad mediante enlaces directos hacia Amazon.es y Amazon.com.
          </p>

          <p>
            El uso de nuestros enlaces de afiliado <strong>no incrementa en ningún caso el precio</strong>{" "}
            que pagas en Amazon. Todos los enlaces comerciales hacia Amazon están marcados
            correctamente con los atributos <code>rel=&quot;nofollow sponsored&quot;</code> en cumplimiento de
            las directrices de Google y del Acuerdo Operativo de Amazon Afiliados.
          </p>

          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
            filiales. Si tienes alguna consulta sobre nuestra política de afiliación, puedes escribir
            a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>{" "}
            o visitar la página oficial del titular{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
