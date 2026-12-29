export const SITE_DOMAIN = "MiDron.top";
export const SITE_NAME = "MiDron.top";
export const SITE_URL = "https://midron.top";
export const SITE_TAGLINE =
  "Guía de Drones, Fotografía Aérea y Comparador Interactivo en Español";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    id: "drones-camara-ultraligeros",
    name: "Drones con Cámara 4K y Ultraligeros (<250g)",
    shortName: "Ultraligeros <250g",
    description:
      "Análisis y rankings de drones sub-250 gramos con etiqueta C0 y cámara 4K estabilizada: DJI Mini 4 Pro, Mini 4K, Flip, Neo, Potensic ATOM, FIMI Mini y HOVERAir.",
    accent: "#c8101a",
    icon: "🛸",
  },
  {
    id: "drones-profesionales-fotografia",
    name: "Drones Profesionales y Fotografía Aérea",
    shortName: "Fotografía Pro",
    description:
      "Drones de doble cámara, sensor de 1 pulgada o 4/3, grabación 10-bit D-Log M y resistencia superior al viento: DJI Air 3S, Mavic 3 Pro, Autel EVO Lite+ y FIMI X8 Pro.",
    accent: "#0a2a9c",
    icon: "📷",
  },
  {
    id: "drones-principiantes-iniciacion",
    name: "Drones para Principiantes, Económicos y Niños",
    shortName: "Principiantes",
    description:
      "Modelos fáciles de pilotar con GPS, retorno a casa, protectores de hélices y kits accesibles en Amazon: Holy Stone, Ryze Tello, Potensic, DEERC, Snaptain y SYMA.",
    accent: "#7a4a00",
    icon: "🧭",
  },
  {
    id: "drones-fpv-inmersivos",
    name: "Drones FPV, Cinewhoop, Gafas y Emisoras",
    shortName: "Drones FPV",
    description:
      "Vuelo en primera persona con DJI Avata 2, DJI Goggles 3, kits RTF BetaFPV Cetus/Meteor, cinewhoops, radiocontroles ExpressLRS y simuladores para dominar el modo Acro.",
    accent: "#c8101a",
    icon: "🥽",
  },
  {
    id: "baterias-carga-energia",
    name: "Baterías de Vuelo, Hubs de Carga y Energía",
    shortName: "Baterías y Carga",
    description:
      "Baterías inteligentes originales, centros de carga bidireccionales, cargadores rápidos USB-C GaN 65W/100W, bolsas ignífugas LiPo IATA y estaciones portátiles de campo.",
    accent: "#0a2a9c",
    icon: "🔋",
  },
  {
    id: "filtros-optica-tarjetas-sd",
    name: "Filtros ND/CPL, Óptica y Tarjetas MicroSD",
    shortName: "Filtros y MicroSD",
    description:
      "Kits de filtros ND y polarizados Freewell, K&F Concept, Skyreat y PolarPro, regla de los 180 grados y tarjetas microSD V30 A2 U3 de SanDisk, Samsung y Lexar para 4K.",
    accent: "#7a4a00",
    icon: "🎞️",
  },
  {
    id: "maletines-mochilas-transporte",
    name: "Maletines Rígidos IP67, Estuches y Mochilas",
    shortName: "Maletines y Mochilas",
    description:
      "Estuches estancos IP67 Lykus Titan y Lekufee con espuma precortada, fundas EVA STARTRC y Sunnylife, mochilas PGYTECH y Lowepro y normativa de cabina en avión.",
    accent: "#100d0c",
    icon: "🎒",
  },
  {
    id: "helices-repuestos-seguridad",
    name: "Hélices, Mandos RC, Landing Pads y Seguridad",
    shortName: "Hélices y Seguridad",
    description:
      "Hélices silenciosas DJI y Master Airscrew, mando con pantalla DJI RC 2, landing pads PGYTECH, luces estroboscópicas nocturnas, módulos Remote ID y calibración IMU/brújula.",
    accent: "#c8101a",
    icon: "⚙️",
  },
];

export function getClusterById(id: string): ClusterDefinition | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
