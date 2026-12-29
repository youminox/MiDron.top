import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas las Guías y Comparativas de Drones en Español",
  description:
    "Explora todas las comparativas activas de drones DJI, Autel, Potensic y Holy Stone, análisis de accesorios y guías técnicas de fotografía aérea y normativa.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const currentPage = Math.max(1, Number(sp?.page || "1") || 1);
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Guías y comparativas de drones."
      description="Archivo completo de análisis de modelos reales en Amazon, comparativas cara a cara, rankings por presupuesto y guías técnicas de fotografía aérea, normativa y mantenimiento."
      articles={articles}
      basePath="/guias/"
      currentPage={currentPage}
      pageSize={24}
    />
  );
}
