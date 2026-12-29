import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import DroneInteractiveComparator from "@/components/DroneInteractiveComparator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Comparador Interactivo de Drones: Autonomía, Cámara 4K, Alcance y Peso",
  description:
    "Compara más de 28 drones reales de DJI, Autel, Potensic, Holy Stone, FIMI, HOVERAir y BetaFPV por autonomía real, resolución de cámara, alcance, peso legal C0/C1 y presupuesto.",
  alternates: { canonical: `${SITE_URL}/comparador-drones/` },
};

export default function ComparadorDronesPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return <DroneInteractiveComparator publishedSlugs={publishedSlugs} standalone />;
}
