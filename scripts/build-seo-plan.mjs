#!/usr/bin/env node
/**
 * Generates data/seo-plan.json for MiDron.top:
 * - Total: 340 unique, zero-cannibalization entries
 * - 180 transactional (16 top-ranking, 88 single-product, 38 product-type, 14 brand, 24 vs-comparison)
 * - 160 informational (20 per cluster across 8 clusters, Google Trends aligned, 0 images)
 * - Exact 20 requiresImage=true transactional articles (all Day-1 indexed, uniqueVisualBrief)
 * - Day-1 Active (20% = 68): 36 transactional (20 img + 16 non-img) + 32 informational (4/cluster), 8–9/cluster
 * - ISR Drip Vault (80% = 272): Round-Robin across clusters & alternating tx/info over 120 days (2026-12-29..2027-04-27, 2–3/day = 68/month)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-29";

const CLUSTERS = [
  "drones-camara-ultraligeros",
  "drones-profesionales-fotografia",
  "drones-principiantes-iniciacion",
  "drones-fpv-inmersivos",
  "baterias-carga-energia",
  "filtros-optica-tarjetas-sd",
  "maletines-mochilas-transporte",
  "helices-repuestos-seguridad",
];

// Exact 20 transactional slugs requiring realistic WebP <100 KB images (all Day-1 indexed)
const IMAGE_BRIEFS = {
  "mejores-drones-calidad-precio":
    "Three foldable modern camera drones of varying sizes arranged cleanly on a sunlit stone mountain overlook beside a screen RC controller",
  "mejores-drones-menos-250-gramos-c0":
    "Ultra-compact sub-250g foldable light-gray camera quadcopter resting effortlessly on an open human palm above coastal cliffs at morning light",
  "mejores-drones-camara-4k-estabilizador":
    "Close-up editorial photograph of a 3-axis mechanical drone camera gimbal with glass wide-angle lens hovering smoothly over blue coastal water",
  "mejores-drones-profesionales-fotografia-aerea":
    "Dual-camera professional dark-gray aerial photography drone hovering stably above dramatic mountain peaks during golden sunset",
  "mejores-drones-para-principiantes":
    "Beginner-friendly GPS foldable camera drone taking off smoothly from a clean outdoor park lawn with a compact remote controller in foreground",
  "mejores-drones-baratos-buenos-amazon":
    "Two value-focused foldable matte-black and silver GPS drones laid neatly beside spare modular batteries on an oak creator desk",
  "mejores-drones-fpv-listos-para-volar":
    "Cinewhoop ducted FPV drone with built-in propeller guards displayed beside sleek matte FPV video goggles and motion joystick on dark slate",
  "mejores-baterias-cargadores-hubs-drones":
    "Three smart lithium flight batteries slotted into a compact charging hub connected to a modern USB-C GaN wall charger on a clean studio workbench",
  "mejores-filtros-nd-polarizados-drones":
    "Precision aluminum-framed multi-coated ND and circular polarizer drone camera filters arranged in an open protective case with subtle optical reflections",
  "mejores-tarjetas-microsd-drones-4k":
    "High-speed microSD cards with USB-C card reader resting next to a folded 4K camera drone and laptop on a minimalist wooden travel desk",
  "mejores-maletines-rigidos-estuches-drones":
    "Open rugged black waterproof IP67 hard drone case with custom precision-cut charcoal foam holding a folded drone, remote screen, and three batteries",
  "mejores-mochilas-transporte-dron-camara":
    "Weatherproof technical photography backpack opened flat on a scenic trail rock revealing modular padded dividers for a drone, lenses, and controller",
  "mejores-accesorios-imprescindibles-dron":
    "Curated aerial pilot field kit flat-lay featuring foldable landing pad, spare low-noise propellers, ND filter box, microSD reader, and strobe light",
  "dji-mini-4-pro-opiniones-analisis":
    "Compact foldable light-gray sub-250g camera drone with prominent corner obstacle vision sensors hovering near a Mediterranean cliffside with screen RC",
  "dji-mini-4k-analisis-opiniones":
    "Lightweight gray entry-level 4K foldable drone unfolded on a wooden coastal pier railing ready for sunrise flight over calm sea",
  "dji-flip-analisis-opiniones":
    "Innovative ultra-compact foldable vlogging drone with integrated full-coverage propeller guards lifting off smoothly over an outdoor terrace",
  "dji-neo-analisis-opiniones":
    "Tiny palm-sized enclosed-propeller autonomous vlog drone hovering gracefully in soft outdoor daylight along a scenic urban boardwalk",
  "potensic-atom-4k-gimbal-3-ejes":
    "Sleek light-silver foldable sub-250g GPS drone with visible 3-axis camera gimbal resting beside two spare batteries and compact controller on stone",
  "dji-air-3s-analisis-opiniones":
    "Mid-size dual-lens aerial photography drone with stacked wide and telephoto camera gimbal hovering against warm golden-hour canyon cliffs",
  "dji-avata-2-analisis-opiniones":
    "Aerodynamic low-profile ducted cinewhoop FPV drone banked dynamically mid-air above a rocky pine valley under crisp morning sunlight",
};

// 16 top-ranking (2 per cluster)
const TOP_RANKINGS = [
  ["drones-camara-ultraligeros", "mejores-drones-calidad-precio", "mejores drones calidad precio", "Mejores Drones Calidad Precio en Amazon: Ranking Completo", ["DJI Mini 4K", "Potensic ATOM 4K", "DJI Mini 4 Pro", "DJI Flip", "FIMI X8 Mini V2"]],
  ["drones-camara-ultraligeros", "mejores-drones-menos-250-gramos-c0", "mejores drones menos de 250 gramos", "Mejores Drones de Menos de 250 Gramos (Clase C0 sin Examen)", ["DJI Mini 4 Pro", "DJI Mini 4K", "Potensic ATOM 4K", "DJI Flip", "DJI Neo", "Autel EVO Nano+"]],
  ["drones-profesionales-fotografia", "mejores-drones-camara-4k-estabilizador", "mejores drones camara 4k estabilizador", "Mejores Drones con Cámara 4K y Gimbal de 3 Ejes en Amazon", ["DJI Air 3S", "DJI Mini 4 Pro", "DJI Mini 4K", "Autel EVO Lite+", "Potensic ATOM 4K"]],
  ["drones-profesionales-fotografia", "mejores-drones-profesionales-fotografia-aerea", "mejores drones profesionales fotografia aerea", "Mejores Drones Profesionales para Fotografía y Vídeo Aéreo", ["DJI Mavic 3 Pro", "DJI Air 3S", "DJI Mavic 3 Classic", "Autel EVO Lite+", "Autel EVO II Pro V3"]],
  ["drones-principiantes-iniciacion", "mejores-drones-para-principiantes", "mejores drones para principiantes", "Mejores Drones para Principiantes Fáciles de Volar con GPS", ["DJI Mini 4K", "DJI Neo", "Potensic ATOM SE", "Holy Stone HS175D", "Ryze Tello"]],
  ["drones-principiantes-iniciacion", "mejores-drones-baratos-buenos-amazon", "mejores drones baratos y buenos", "Mejores Drones Baratos y Buenos que Sí Valen la Pena en Amazon", ["Potensic ATOM LT", "Holy Stone HS175D", "Holy Stone HS720G", "DJI Neo", "DEERC D20"]],
  ["drones-fpv-inmersivos", "mejores-drones-fpv-listos-para-volar", "mejores drones fpv listos para volar", "Mejores Drones FPV y Kits RTF Listos para Volar en Amazon", ["DJI Avata 2", "BetaFPV Cetus X", "BetaFPV Cetus Pro", "BetaFPV Aquila16", "GEPRC TinyGO 4K"]],
  ["drones-fpv-inmersivos", "mejores-gafas-mandos-fpv-drones", "mejores gafas y mandos fpv", "Mejores Gafas FPV y Emisoras Radiocontrol ELRS para Drones", ["DJI Goggles 3", "DJI Goggles N3", "DJI FPV Remote Controller 3", "RadioMaster Pocket ELRS", "RadioMaster Boxer"]],
  ["baterias-carga-energia", "mejores-baterias-cargadores-hubs-drones", "mejores baterias y cargadores drones", "Mejores Baterías Inteligentes, Hubs y Cargadores GaN para Drones", ["Batería Inteligente DJI Mini 4 Pro", "Centro de Carga Bidireccional DJI", "Hanatora Cargador Paralelo LCD", "Anker Prime 67W GaN", "UGREEN Nexode 100W GaN"]],
  ["baterias-carga-energia", "mejores-estaciones-energia-bolsas-lipo-drones", "mejores estaciones energia y bolsas lipo drones", "Mejores Estaciones Portátiles y Bolsas Ignífugas LiPo para Drones", ["Jackery Explorer 300 Plus", "EcoFlow RIVER 2", "Zeee LiPo Safe Bag", "Sunnylife LiPo Guard", "Ovonic LiPo Safe Bag"]],
  ["filtros-optica-tarjetas-sd", "mejores-filtros-nd-polarizados-drones", "mejores filtros nd para drones", "Mejores Filtros ND y Polarizados CPL para Drones DJI en Amazon", ["Freewell All Day 6-Pack", "K&F Concept ND4-ND64 CPL", "PolarPro Vivid Collection", "Skyreat ND Multicapa", "Filtros ND Oficiales DJI"]],
  ["filtros-optica-tarjetas-sd", "mejores-tarjetas-microsd-drones-4k", "mejores tarjetas microsd para drones 4k", "Mejores Tarjetas MicroSD V30 A2 U3 para Grabar en 4K con Dron", ["SanDisk Extreme microSDXC V30", "SanDisk Extreme PRO microSDXC", "Samsung PRO Plus microSDXC", "Lexar Silver Plus 1066x", "Kingston Canvas Go! Plus"]],
  ["maletines-mochilas-transporte", "mejores-maletines-rigidos-estuches-drones", "mejores maletines rigidos para drones", "Mejores Maletines Rígidos IP67 y Estuches EVA para Drones", ["Lykus Titan MM410 IP67", "Lykus Titan MA310 IP67", "Lekufee Maletín IP67", "STARTRC Estuche EVA", "Sunnylife Bolsa Rígida"]],
  ["maletines-mochilas-transporte", "mejores-mochilas-transporte-dron-camara", "mejores mochilas para drones", "Mejores Mochilas para Transportar Dron y Equipo Fotográfico", ["PGYTECH OneMo 2 25L", "Lowepro DroneGuard BP 250", "PGYTECH OneGo Air", "Lowepro Flipside Trek BP 350", "Tarion Pro PB-01"]],
  ["helices-repuestos-seguridad", "mejores-accesorios-imprescindibles-dron", "mejores accesorios imprescindibles dron", "Mejores Accesorios Imprescindibles para tu Dron en Amazon", ["PGYTECH Landing Pad Pro", "Freewell Filtros ND", "SanDisk Extreme V30", "Lykus Titan IP67", "VIFLY Strobe Nocturna"]],
  ["helices-repuestos-seguridad", "mejores-helices-landing-pad-protectores-dron", "mejores helices y landing pad drones", "Mejores Hélices Silenciosas, Landing Pads y Protectores de Dron", ["Master Airscrew Stealth", "Hélices Originales DJI", "PGYTECH Landing Pad Pro 75cm", "Protector Hélices 360° DJI", "Tren Aterrizaje Sunnylife"]],
];

// 88 single-product (exact Amazon models across the 8 clusters)
const SINGLE_PRODUCTS = [
  // Cluster 1: drones-camara-ultraligeros (16)
  ["drones-camara-ultraligeros", "dji-mini-4-pro-opiniones-analisis", "dji mini 4 pro opiniones", "DJI Mini 4 Pro: Análisis, Especificaciones y Opiniones Reales", ["DJI Mini 4 Pro", "DJI Mini 3", "DJI Air 3S", "DJI Flip"]],
  ["drones-camara-ultraligeros", "dji-mini-4k-analisis-opiniones", "dji mini 4k opiniones", "DJI Mini 4K: Análisis Completo, Cámara, Vuelo y Pros/Contras", ["DJI Mini 4K", "DJI Mini 2 SE", "Potensic ATOM 4K"]],
  ["drones-camara-ultraligeros", "dji-flip-analisis-opiniones", "dji flip opiniones", "DJI Flip: Análisis a Fondo del Dron Plegable con Protectores", ["DJI Flip", "DJI Mini 4 Pro", "DJI Neo"]],
  ["drones-camara-ultraligeros", "dji-neo-analisis-opiniones", "dji neo opiniones", "DJI Neo: Análisis, Vuelo Autónomo sin Mando y Opiniones", ["DJI Neo", "HOVERAir X1", "DJI Flip"]],
  ["drones-camara-ultraligeros", "dji-mini-3-analisis-opiniones", "dji mini 3 opiniones", "DJI Mini 3: Análisis, Grabación Vertical y Relación Calidad-Precio", ["DJI Mini 3", "DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "dji-mini-2-se-analisis-opiniones", "dji mini 2 se opiniones", "DJI Mini 2 SE: Análisis, Cámara 2.7K y Si Sigue Valiendo la Pena", ["DJI Mini 2 SE", "DJI Mini 4K", "Potensic ATOM SE"]],
  ["drones-camara-ultraligeros", "potensic-atom-4k-gimbal-3-ejes", "potensic atom 4k opiniones", "Potensic ATOM 4K (Gimbal 3 Ejes): Análisis y Opiniones en Amazon", ["Potensic ATOM 4K", "DJI Mini 4K", "Potensic ATOM SE"]],
  ["drones-camara-ultraligeros", "potensic-atom-se-analisis-opiniones", "potensic atom se opiniones", "Potensic ATOM SE: Análisis del Dron GPS Sub-250g con EIS", ["Potensic ATOM SE", "Potensic ATOM 4K", "Potensic ATOM LT"]],
  ["drones-camara-ultraligeros", "potensic-atom-lt-analisis-opiniones", "potensic atom lt opiniones", "Potensic ATOM LT: Análisis de Autonomía 40 Minutos y Cámara 2.5K", ["Potensic ATOM LT", "Potensic ATOM SE", "Holy Stone HS175D"]],
  ["drones-camara-ultraligeros", "fimi-x8-mini-v2-analisis-opiniones", "fimi x8 mini v2 opiniones", "FIMI X8 Mini V2: Análisis, Alcance 9 km y Alternativa a DJI", ["FIMI X8 Mini V2", "Potensic ATOM 4K", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "fimi-mini-3-analisis-opiniones", "fimi mini 3 opiniones", "FIMI Mini 3: Análisis del Dron 4K/60fps Sub-250g de Ecosistema Xiaomi", ["FIMI Mini 3", "FIMI X8 Mini V2", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "holy-stone-hs900-analisis-opiniones", "holy stone hs900 opiniones", "Holy Stone HS900: Análisis de Gimbal 3 Ejes y Cámara Sony 4K", ["Holy Stone HS900", "Potensic ATOM 4K", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "holy-stone-hs360s-analisis-opiniones", "holy stone hs360s opiniones", "Holy Stone HS360S: Análisis, Peso Ligero y Opiniones de Principiantes", ["Holy Stone HS360S", "Holy Stone HS175D", "Potensic ATOM LT"]],
  ["drones-camara-ultraligeros", "hoverair-x1-analisis-opiniones", "hoverair x1 opiniones", "HOVERAir X1: Análisis del Dron Selfie Autónomo de 125 Gramos", ["HOVERAir X1", "DJI Neo", "HOVERAir X1 ProMax"]],
  ["drones-camara-ultraligeros", "hoverair-x1-promax-analisis-opiniones", "hoverair x1 promax opiniones", "HOVERAir X1 ProMax: Análisis de Seguimiento Deportivo 8K y 4K/120", ["HOVERAir X1 ProMax", "HOVERAir X1", "DJI Flip"]],
  ["drones-camara-ultraligeros", "autel-evo-nano-plus-analisis-opiniones", "autel evo nano plus opiniones", "Autel EVO Nano+: Análisis del Sensor RYYB 50 MP en Menos de 249g", ["Autel EVO Nano+", "DJI Mini 4 Pro", "DJI Mini 3"]],

  // Cluster 2: drones-profesionales-fotografia (11)
  ["drones-profesionales-fotografia", "dji-air-3s-analisis-opiniones", "dji air 3s opiniones", "DJI Air 3S: Análisis de Sensor 1 Pulgada, LiDAR y Doble Cámara", ["DJI Air 3S", "DJI Air 3", "DJI Mavic 3 Pro"]],
  ["drones-profesionales-fotografia", "dji-air-3-analisis-opiniones", "dji air 3 opiniones", "DJI Air 3: Análisis Completo, Teleobjetivo 70mm y 46 Min de Vuelo", ["DJI Air 3", "DJI Air 3S", "Autel EVO Lite+"]],
  ["drones-profesionales-fotografia", "dji-mavic-3-pro-analisis-opiniones", "dji mavic 3 pro opiniones", "DJI Mavic 3 Pro: Análisis de Triple Cámara Hasselblad 4/3", ["DJI Mavic 3 Pro", "DJI Mavic 3 Classic", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "dji-mavic-3-classic-analisis-opiniones", "dji mavic 3 classic opiniones", "DJI Mavic 3 Classic: Análisis Hasselblad 4/3 y Apertura Variable C1", ["DJI Mavic 3 Classic", "DJI Mavic 3 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "autel-evo-lite-plus-analisis-opiniones", "autel evo lite plus opiniones", "Autel EVO Lite+: Análisis del Sensor 1 Pulgada 5.4K y Apertura f/2.8", ["Autel EVO Lite+", "DJI Air 3S", "DJI Mavic 3 Classic"]],
  ["drones-profesionales-fotografia", "autel-evo-ii-pro-v3-analisis-opiniones", "autel evo ii pro v3 opiniones", "Autel EVO II Pro V3: Análisis 6K Profesional para Inspección y Cine", ["Autel EVO II Pro V3", "DJI Mavic 3 Pro", "Autel EVO Lite+"]],
  ["drones-profesionales-fotografia", "fimi-x8-pro-analisis-opiniones", "fimi x8 pro opiniones", "FIMI X8 Pro: Análisis de Resistencia al Viento, Alcance 15 km y 48 MP", ["FIMI X8 Pro", "FIMI X8 SE 2022 V2", "DJI Air 3"]],
  ["drones-profesionales-fotografia", "fimi-x8-se-v2-analisis-opiniones", "fimi x8 se v2 opiniones", "FIMI X8 SE V2: Análisis, Estabilidad en Viento y Opiniones", ["FIMI X8 SE V2", "FIMI X8 Pro", "Ruko F11GIM2"]],
  ["drones-profesionales-fotografia", "ruko-f11gim2-analisis-opiniones", "ruko f11gim2 opiniones", "Ruko F11GIM2: Análisis del Dron GPS con Gimbal 2 Ejes y 2 Baterías", ["Ruko F11GIM2", "Ruko F11PRO", "Bwine F7GB2"]],
  ["drones-profesionales-fotografia", "ruko-f11pro-analisis-opiniones", "ruko f11pro opiniones", "Ruko F11PRO: Análisis de Estabilidad Brushless y Kit de Viaje", ["Ruko F11PRO", "Ruko F11GIM2", "Holy Stone HS720G"]],
  ["drones-profesionales-fotografia", "bwine-f7gb2-analisis-opiniones", "bwine f7gb2 opiniones", "Bwine F7GB2: Análisis de Gimbal 3 Ejes, GPS 3 km y Doble Batería", ["Bwine F7GB2", "Ruko F11GIM2", "Potensic ATOM 4K"]],

  // Cluster 3: drones-principiantes-iniciacion (15)
  ["drones-principiantes-iniciacion", "holy-stone-hs175d-analisis-opiniones", "holy stone hs175d opiniones", "Holy Stone HS175D: Análisis del Dron GPS Plegable Más Vendido", ["Holy Stone HS175D", "Holy Stone HS720G", "Potensic ATOM LT"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs720g-analisis-opiniones", "holy stone hs720g opiniones", "Holy Stone HS720G: Análisis de Gimbal 2 Ejes, GPS y Maletín", ["Holy Stone HS720G", "Holy Stone HS720E", "Holy Stone HS175D"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs720e-analisis-opiniones", "holy stone hs720e opiniones", "Holy Stone HS720E: Análisis de Cámara EIS Sony y Doble Batería", ["Holy Stone HS720E", "Holy Stone HS720G", "Potensic ATOM SE"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs440-analisis-opiniones", "holy stone hs440 opiniones", "Holy Stone HS440: Análisis del Dron Plegable 1080p Económico", ["Holy Stone HS440", "Holy Stone HS175D", "DEERC D10"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs210-mini-dron-interior", "holy stone hs210 opiniones", "Holy Stone HS210: Análisis del Mini Dron con 3 Baterías para Niños", ["Holy Stone HS210", "DEERC D20", "Potensic A20"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs110g-analisis-opiniones", "holy stone hs110g opiniones", "Holy Stone HS110G: Análisis del Dron GPS de Iniciación con 2 Baterías", ["Holy Stone HS110G", "Holy Stone HS175D", "Potensic T25"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs430-analisis-opiniones", "holy stone hs430 opiniones", "Holy Stone HS430: Análisis del Dron Infantil Plegable con 3 Baterías", ["Holy Stone HS430", "Holy Stone HS210", "DEERC D20"]],
  ["drones-principiantes-iniciacion", "ryze-tello-dji-analisis-opiniones", "ryze tello dji opiniones", "Ryze Tello (Tecnología DJI): Análisis Educativo, Scratch y Python", ["Ryze Tello", "DJI Neo", "Holy Stone HS210"]],
  ["drones-principiantes-iniciacion", "potensic-a20-mini-dron-analisis", "potensic a20 opiniones", "Potensic A20 Mini: Análisis del Micro Dron Estable para Interiores", ["Potensic A20", "Holy Stone HS210", "DEERC D20"]],
  ["drones-principiantes-iniciacion", "potensic-t25-gps-analisis-opiniones", "potensic t25 opiniones", "Potensic T25 GPS: Análisis, Retorno a Casa y Opiniones Reales", ["Potensic T25", "Holy Stone HS175D", "Potensic ATOM LT"]],
  ["drones-principiantes-iniciacion", "deerc-d20-mini-dron-analisis", "deerc d20 opiniones", "DEERC D20 Mini: Análisis del Dron Económico con Cámara para Niños", ["DEERC D20", "DEERC D10", "Holy Stone HS210"]],
  ["drones-principiantes-iniciacion", "deerc-d10-plegable-analisis-opiniones", "deerc d10 opiniones", "DEERC D10 Plegable: Análisis de Cámara 2K Económica e Iniciación", ["DEERC D10", "DEERC D20", "Holy Stone HS440"]],
  ["drones-principiantes-iniciacion", "snaptain-s5c-analisis-opiniones", "snaptain s5c opiniones", "Snaptain S5C WiFi FPV: Análisis y Opiniones para Primeros Vuelos", ["Snaptain S5C", "Holy Stone HS440", "DEERC D10"]],
  ["drones-principiantes-iniciacion", "syma-x500-pro-gps-analisis", "syma x500 pro opiniones", "SYMA X500 Pro GPS: Análisis de Motores Brushless Económicos", ["SYMA X500 Pro", "Holy Stone HS175D", "Potensic T25"]],
  ["drones-principiantes-iniciacion", "loolinn-z3-mini-dron-ninos-analisis", "loolinn z3 opiniones", "Loolinn Z3 Mini Dron: Análisis de Resistencia y Facilidad para Niños", ["Loolinn Z3", "Holy Stone HS210", "DEERC D20"]],

  // Cluster 4: drones-fpv-inmersivos (12)
  ["drones-fpv-inmersivos", "dji-avata-2-analisis-opiniones", "dji avata 2 opiniones", "DJI Avata 2 (Fly More Combo): Análisis FPV, Goggles 3 y D-Log M", ["DJI Avata 2", "DJI Goggles 3", "DJI RC Motion 3"]],
  ["drones-fpv-inmersivos", "dji-fpv-combo-analisis-opiniones", "dji fpv combo opiniones", "DJI FPV Combo: Análisis de Velocidad 140 km/h y Modo Manual Acro", ["DJI FPV Combo", "DJI Avata 2", "DJI FPV Remote Controller 3"]],
  ["drones-fpv-inmersivos", "dji-goggles-3-analisis-opiniones", "dji goggles 3 opiniones", "DJI Goggles 3: Análisis Micro-OLED 100Hz, Real View PiP y Dioptrías", ["DJI Goggles 3", "DJI Goggles N3", "DJI Avata 2"]],
  ["drones-fpv-inmersivos", "dji-goggles-n3-analisis-opiniones", "dji goggles n3 opiniones", "DJI Goggles N3: Análisis de las Gafas FPV Económicas para Avata 2 y Neo", ["DJI Goggles N3", "DJI Goggles 3", "DJI Neo"]],
  ["drones-fpv-inmersivos", "dji-rc-motion-3-analisis-opiniones", "dji rc motion 3 opiniones", "DJI RC Motion 3: Análisis del Mando de Movimiento Intuitivo FPV", ["DJI RC Motion 3", "DJI FPV Remote Controller 3", "DJI Avata 2"]],
  ["drones-fpv-inmersivos", "dji-fpv-remote-controller-3-analisis", "dji fpv remote controller 3 opiniones", "DJI FPV Remote Controller 3: Análisis para Modo Manual y Simuladores", ["DJI FPV Remote Controller 3", "DJI RC Motion 3", "RadioMaster Pocket ELRS"]],
  ["drones-fpv-inmersivos", "betafpv-cetus-pro-fpv-kit", "betafpv cetus pro opiniones", "BetaFPV Cetus Pro FPV Kit: Análisis del Kit Brushless de Iniciación", ["BetaFPV Cetus Pro", "BetaFPV Cetus X", "BetaFPV Aquila16"]],
  ["drones-fpv-inmersivos", "betafpv-cetus-x-fpv-kit", "betafpv cetus x opiniones", "BetaFPV Cetus X FPV Kit: Análisis 2S ELRS y Betaflight para Principiantes", ["BetaFPV Cetus X", "BetaFPV Cetus Pro", "GEPRC TinyGO 4K"]],
  ["drones-fpv-inmersivos", "betafpv-meteor75-pro-analisis", "betafpv meteor75 pro opiniones", "BetaFPV Meteor75 Pro: Análisis del Tiny Whoop Brushless 1S ELRS", ["BetaFPV Meteor75 Pro", "BetaFPV Cetus X", "RadioMaster Pocket ELRS"]],
  ["drones-fpv-inmersivos", "betafpv-aquila16-fpv-kit-analisis", "betafpv aquila16 opiniones", "BetaFPV Aquila16 FPV Kit: Análisis de Vuelo Estacionario y Batería Modular", ["BetaFPV Aquila16", "BetaFPV Cetus Pro", "BetaFPV Cetus X"]],
  ["drones-fpv-inmersivos", "geprc-tinygo-4k-fpv-kit-analisis", "geprc tinygo 4k opiniones", "GEPRC TinyGO 4K FPV RTF: Análisis de Grabación 4K en Kit Listo para Volar", ["GEPRC TinyGO 4K", "BetaFPV Cetus X", "DJI Avata 2"]],
  ["drones-fpv-inmersivos", "radiomaster-pocket-elrs-analisis", "radiomaster pocket elrs opiniones", "RadioMaster Pocket ELRS: Análisis de la Emisora Compacta para FPV y PC", ["RadioMaster Pocket ELRS", "RadioMaster Boxer", "DJI FPV Remote Controller 3"]],

  // Cluster 5: baterias-carga-energia (9)
  ["baterias-carga-energia", "bateria-inteligente-dji-mini-4-pro-mini-3", "bateria inteligente dji mini 4 pro", "Batería de Vuelo Inteligente DJI Mini 4 Pro y Mini 3: Análisis y Peso", ["Batería Inteligente DJI Mini 4 Pro", "Batería Plus DJI Mini 3", "Centro de Carga Bidireccional DJI"]],
  ["baterias-carga-energia", "centro-carga-bidireccional-dji-mini-4-pro", "centro de carga bidireccional dji mini 4 pro", "Centro de Carga Bidireccional DJI Mini 4 Pro / Mini 3: Análisis y Tiempos", ["Centro de Carga Bidireccional DJI Mini 4 Pro", "Hanatora Cargador Paralelo LCD", "Anker Prime 67W GaN"]],
  ["baterias-carga-energia", "bateria-hub-carga-dji-air-3-air-3s", "bateria dji air 3 air 3s", "Batería Inteligente y Hub con Acumulación de Energía DJI Air 3 / 3S", ["Batería DJI Air 3S", "Hub de Carga DJI Air 3", "UGREEN Nexode 100W GaN"]],
  ["baterias-carga-energia", "bateria-centro-carga-dji-avata-2", "bateria dji avata 2", "Batería Inteligente y Centro de Carga DJI Avata 2: Autonomía Real", ["Batería DJI Avata 2", "Hub Bidireccional Avata 2", "Anker 65W GaN"]],
  ["baterias-carga-energia", "bateria-hub-triple-dji-neo", "bateria dji neo hub carga", "Batería y Centro de Carga Bidireccional Triple DJI Neo: Análisis", ["Batería DJI Neo", "Hub Carga Triple DJI Neo", "Anker Nano II 65W"]],
  ["baterias-carga-energia", "cargador-paralelo-hanatora-dji-mini-air", "cargador paralelo hanatora dji", "Cargador Paralelo LCD Hanatora para DJI Mini 4 Pro, Mini 3 y Air 3", ["Hanatora Cargador Paralelo LCD", "Centro de Carga Bidireccional DJI", "UGREEN Nexode 100W"]],
  ["baterias-carga-energia", "cargador-gan-anker-ugreen-65w-100w-drones", "cargador gan 65w 100w drones dji", "Cargadores USB-C GaN Anker Prime y UGREEN Nexode 65W–100W para DJI", ["Anker Prime 67W GaN", "UGREEN Nexode 100W GaN", "Cargador DJI 65W Portable"]],
  ["baterias-carga-energia", "bolsa-ignifuga-zeee-lipo-safe-bag", "bolsa ignifuga zeee lipo safe bag", "Bolsa Ignífuga Zeee LiPo Safe Bag: Análisis de Seguridad y Viajes Avión", ["Zeee LiPo Safe Bag", "Sunnylife LiPo Guard", "Ovonic LiPo Safe Bag"]],
  ["baterias-carga-energia", "estacion-energia-jackery-explorer-300-plus-drones", "jackery explorer 300 plus drones", "Jackery Explorer 300 Plus: Análisis para Recargar Baterías de Dron en Campo", ["Jackery Explorer 300 Plus", "EcoFlow RIVER 2", "Anker Solix C300"]],

  // Cluster 6: filtros-optica-tarjetas-sd (9)
  ["filtros-optica-tarjetas-sd", "filtros-freewell-all-day-dji-mini-4-pro", "filtros freewell all day dji mini 4 pro", "Freewell All Day 6-Pack ND/PL para DJI Mini 4 Pro: Análisis Óptico", ["Freewell All Day 6-Pack Mini 4 Pro", "K&F Concept ND Mini 4 Pro", "PolarPro Vivid Mini 4 Pro"]],
  ["filtros-optica-tarjetas-sd", "filtros-kf-concept-nd-cpl-dji-mini-4-pro", "filtros k&f concept dji mini 4 pro", "K&F Concept Kit ND4–ND64 + CPL para DJI Mini 4 Pro: Calidad-Precio", ["K&F Concept ND4-ND64 CPL Mini 4 Pro", "Freewell All Day Mini 4 Pro", "Sunnylife Filtros ND"]],
  ["filtros-optica-tarjetas-sd", "filtros-kf-concept-dji-mini-4k-mini-2-se", "filtros nd dji mini 4k", "K&F Concept Filtros ND y CPL para DJI Mini 4K y Mini 2 SE: Análisis", ["K&F Concept ND Mini 4K", "Freewell ND Mini 2 SE", "Skyreat ND Mini 4K"]],
  ["filtros-optica-tarjetas-sd", "filtros-freewell-bright-day-dji-air-3-3s", "filtros freewell dji air 3s", "Freewell Bright Day ND/PL para DJI Air 3 y Air 3S: Análisis Doble Lente", ["Freewell Bright Day Air 3S", "K&F Concept ND Air 3S", "Filtros ND Oficiales DJI Air 3S"]],
  ["filtros-optica-tarjetas-sd", "filtros-nd-skyreat-dji-avata-2", "filtros nd skyreat dji avata 2", "Filtros ND Multicapa Skyreat y Freewell para DJI Avata 2: Análisis", ["Skyreat ND Avata 2", "Freewell ND Avata 2", "K&F Concept ND Avata 2"]],
  ["filtros-optica-tarjetas-sd", "lente-gran-angular-oficial-dji-mini-4-pro", "lente gran angular dji mini 4 pro", "Lente Gran Angular Oficial 100° para DJI Mini 4 Pro: ¿Merece la Pena?", ["Lente Gran Angular DJI Mini 4 Pro", "Freewell Anamórfica Mini 4 Pro", "Freewell Gran Angular"]],
  ["filtros-optica-tarjetas-sd", "tarjeta-sandisk-extreme-microsd-v30-dron", "sandisk extreme microsd v30 dron", "SanDisk Extreme microSDXC 128GB/256GB V30 A2 U3: Análisis en Drones 4K", ["SanDisk Extreme microSDXC 256GB", "SanDisk Extreme PRO 256GB", "Samsung PRO Plus 256GB"]],
  ["filtros-optica-tarjetas-sd", "tarjeta-samsung-pro-plus-microsd-dron", "samsung pro plus microsd dron", "Samsung PRO Plus microSDXC 256GB V30 A2: Velocidad Real en Vídeo 4K", ["Samsung PRO Plus microSDXC 256GB", "SanDisk Extreme 256GB", "Lexar Silver Plus 256GB"]],
  ["filtros-optica-tarjetas-sd", "tarjeta-lexar-silver-plus-1066x-dron", "lexar silver plus 1066x microsd dron", "Lexar Professional Silver Plus / 1066x V30: Análisis para 4K/60 y RAW", ["Lexar Silver Plus 1066x 256GB", "SanDisk Extreme PRO", "Samsung PRO Plus"]],

  // Cluster 7: maletines-mochilas-transporte (8)
  ["maletines-mochilas-transporte", "maletin-lykus-titan-mm410-dji-mini-4-pro", "lykus titan mm410 opiniones", "Lykus Titan MM410 IP67 para DJI Mini 4 Pro: Análisis del Maletín Estanco", ["Lykus Titan MM410", "Lekufee IP67 Mini 4 Pro", "STARTRC Estuche Mini 4 Pro"]],
  ["maletines-mochilas-transporte", "maletin-lykus-titan-ma310-dji-air-3-3s", "lykus titan ma310 opiniones", "Lykus Titan MA310 IP67 para DJI Air 3 y Air 3S: Protección Total", ["Lykus Titan MA310", "Lekufee IP67 Air 3S", "PGYTECH OneMo 2"]],
  ["maletines-mochilas-transporte", "maletin-lekufee-ip67-dji-mini-4k-mini-2", "maletin lekufee dji mini 4k", "Maletín Impermeable Lekufee IP67 para DJI Mini 4K, Mini 3 y Mini 2 SE", ["Lekufee IP67 Mini 4K", "Lykus Titan MM410", "Sunnylife Bolsa Mini 4K"]],
  ["maletines-mochilas-transporte", "maletin-lekufee-ip67-dji-avata-2", "maletin lekufee dji avata 2", "Maletín Estanco Lekufee IP67 para DJI Avata 2 y Goggles 3: Análisis", ["Lekufee IP67 Avata 2", "Lykus Titan M300 Avata 2", "STARTRC Bolsa Avata 2"]],
  ["maletines-mochilas-transporte", "mochila-pgytech-onemo-2-dron-camara", "pgytech onemo 2 opiniones", "PGYTECH OneMo 2 25L/35L: Análisis de la Mochila Definitiva para Dron", ["PGYTECH OneMo 2 25L", "Lowepro DroneGuard BP 250", "PGYTECH OneGo Air"]],
  ["maletines-mochilas-transporte", "mochila-lowepro-droneguard-bp-250", "lowepro droneguard bp 250 opiniones", "Lowepro DroneGuard BP 250: Análisis de Protección Rígida y Ergonomía", ["Lowepro DroneGuard BP 250", "PGYTECH OneMo 2", "Tarion Pro PB-01"]],
  ["maletines-mochilas-transporte", "estuche-eva-startrc-dji-neo-fly-more", "estuche startrc dji neo", "Estuche Rígido EVA STARTRC para DJI Neo Fly More Combo: Análisis", ["STARTRC Estuche DJI Neo", "Sunnylife Funda DJI Neo", "Lekufee Estuche Neo"]],
  ["maletines-mochilas-transporte", "bolsa-rigida-sunnylife-dji-flip-mini", "bolsa rigida sunnylife dji flip", "Bolsa de Transporte Rígida Sunnylife para DJI Flip y Serie Mini", ["Sunnylife Bolsa Combo DJI Flip", "STARTRC Estuche DJI Flip", "Lykus Titan MM410"]],

  // Cluster 8: helices-repuestos-seguridad (8)
  ["helices-repuestos-seguridad", "mando-dji-rc-2-pantalla-integrada-analisis", "dji rc 2 mando opiniones", "Control Remoto DJI RC 2 con Pantalla 700 Nits: Análisis y Compatibilidad", ["DJI RC 2", "DJI RC-N2", "Sunnylife Parasol RC 2"]],
  ["helices-repuestos-seguridad", "helices-master-airscrew-stealth-dji-mini-air", "helices master airscrew stealth opiniones", "Hélices Master Airscrew Stealth para DJI Mini 4 Pro y Air 3: ¿Reducen Ruido?", ["Master Airscrew Stealth Mini 4 Pro", "Hélices Originales DJI Mini 4 Pro", "Master Airscrew Air 3"]],
  ["helices-repuestos-seguridad", "helices-originales-bajo-ruido-dji-mini-air", "helices originales dji mini 4 pro", "Hélices Originales Bajo Ruido DJI (Mini 4 Pro, Mini 4K, Air 3S): Análisis", ["Hélices Originales DJI Mini 4 Pro", "Hélices DJI Mini 4K", "Master Airscrew Stealth"]],
  ["helices-repuestos-seguridad", "plataforma-pgytech-landing-pad-pro-analisis", "pgytech landing pad pro opiniones", "PGYTECH Landing Pad Pro (50 y 75 cm): Análisis de la Plataforma Lastrada", ["PGYTECH Landing Pad Pro 50cm", "STARTRC Landing Pad 75cm", "Hoodman Drone Launch Pad"]],
  ["helices-repuestos-seguridad", "protector-helices-360-dji-mini-4-pro-4k", "protector helices 360 dji mini 4 pro", "Protector de Hélices 360° Oficial DJI Mini 4 Pro y Mini 4K: Peso y Uso", ["Protector Hélices 360° DJI Mini 4 Pro", "Protector Hélices DJI Mini 4K", "Sunnylife Protector Ligero"]],
  ["helices-repuestos-seguridad", "luz-estroboscopica-vifly-strobe-firehouse", "luz estroboscopica dron vuelo nocturno", "Luz Estroboscópica VIFLY Strobe y Firehouse Arc V para Vuelo Nocturno", ["VIFLY Strobe LED", "Firehouse Technology Arc V", "Sunnylife Luz Estroboscópica"]],
  ["helices-repuestos-seguridad", "parasol-protector-sunnylife-dji-rc-2", "parasol protector sunnylife dji rc 2", "Parasol y Protector 2-en-1 Sunnylife + Cristal Templado para DJI RC 2", ["Sunnylife Parasol 2-en-1 DJI RC 2", "STARTRC Cristal Templado RC 2", "Correa Lanyard CNC Sunnylife"]],
  ["helices-repuestos-seguridad", "modulo-remote-id-dronetag-bs-holy-stone", "modulo remote id externo dron", "Módulo Remote ID Externo Dronetag BS y Holy Stone: Cumplimiento Legal", ["Dronetag BS Remote ID", "Holy Stone Remote ID Module", "Ruko Remote ID"]],
];

// 38 product-type (subcategories by budget, use-case, technology, and accessory types)
const PRODUCT_TYPES = [
  ["drones-principiantes-iniciacion", "drones-menos-de-100-euros", "mejores drones menos de 100 euros", "Mejores Drones por Menos de 100 €/$ en Amazon: Modelos que Sí Vuelan Bien", ["DEERC D20", "Holy Stone HS210", "Holy Stone HS440", "Potensic A20"]],
  ["drones-principiantes-iniciacion", "drones-menos-de-200-euros", "mejores drones menos de 200 euros", "Mejores Drones por Menos de 200 €/$ con GPS y Cámara en Amazon", ["DJI Neo", "Potensic ATOM LT", "Holy Stone HS175D", "Ryze Tello"]],
  ["drones-camara-ultraligeros", "drones-menos-de-300-euros", "mejores drones menos de 300 euros", "Mejores Drones por Menos de 300 €/$ con Cámara 4K Real y Gimbal", ["DJI Mini 4K", "Potensic ATOM 4K", "FIMI X8 Mini V2", "Holy Stone HS900"]],
  ["drones-camara-ultraligeros", "drones-menos-de-500-euros", "mejores drones menos de 500 euros", "Mejores Drones por Menos de 500 €/$ Calidad-Precio para Viajes y 4K", ["DJI Flip", "DJI Mini 3", "Potensic ATOM Fly More", "FIMI Mini 3"]],
  ["drones-profesionales-fotografia", "drones-gama-alta-cinematograficos", "drones gama alta cinematograficos", "Mejores Drones de Gama Alta (+1000 €/$) para Cine y Producción Comercial", ["DJI Mavic 3 Pro", "DJI Air 3S", "DJI Mavic 3 Classic", "Autel EVO II Pro V3"]],
  ["drones-camara-ultraligeros", "drones-seguimiento-automatico-follow-me", "drones con seguimiento automatico follow me", "Mejores Drones con Seguimiento Automático ActiveTrack / Follow Me", ["DJI Mini 4 Pro", "DJI Flip", "HOVERAir X1 ProMax", "DJI Air 3S", "DJI Neo"]],
  ["drones-camara-ultraligeros", "drones-selfie-autonomos-bolsillo", "drones selfie autonomos sin mando", "Mejores Drones Selfie Autónomos de Bolsillo sin Control Remoto", ["DJI Neo", "HOVERAir X1", "HOVERAir X1 ProMax", "DJI Flip"]],
  ["drones-principiantes-iniciacion", "drones-para-ninos-resistentes", "mejores drones para ninos resistentes", "Mejores Drones para Niños Seguros con Protectores y Baterías Extra", ["Holy Stone HS210", "DEERC D20", "Potensic A20", "Holy Stone HS430", "Ryze Tello"]],
  ["drones-principiantes-iniciacion", "drones-con-gps-retorno-automatico", "drones con gps y retorno a casa", "Mejores Drones con GPS y Retorno Automático a Casa (RTH) Fiable", ["DJI Mini 4K", "Potensic ATOM 4K", "Potensic ATOM SE", "Holy Stone HS175D"]],
  ["drones-camara-ultraligeros", "drones-plegables-compactos-viajar", "mejores drones plegables para viajar", "Mejores Drones Plegables y Compactos para Viajar en Avión y Mochila", ["DJI Mini 4 Pro", "DJI Flip", "DJI Mini 4K", "DJI Neo", "Potensic ATOM 4K"]],
  ["drones-profesionales-fotografia", "drones-resistentes-al-viento", "drones resistentes al viento", "Mejores Drones Resistentes al Viento Fuerte (Nivel 5 y 6) para Costa y Montaña", ["DJI Air 3S", "DJI Mavic 3 Pro", "Autel EVO Lite+", "FIMI X8 Pro", "DJI Mini 4 Pro"]],
  ["drones-profesionales-fotografia", "drones-sensores-anticolision-obstaculos", "drones con sensores anticolision obstaculos", "Mejores Drones con Sensores Anticolisión Omnidireccionales 360°", ["DJI Air 3S", "DJI Mini 4 Pro", "DJI Mavic 3 Pro", "DJI Air 3", "Autel EVO II Pro V3"]],
  ["drones-camara-ultraligeros", "drones-grabacion-vertical-redes-sociales", "drones grabacion vertical tiktok reels", "Mejores Drones con Grabación Vertical Nativa 9:16 para Reels y TikTok", ["DJI Mini 4 Pro", "DJI Mini 3", "DJI Flip", "DJI Neo"]],
  ["drones-profesionales-fotografia", "drones-doble-camara-zoom-optico", "drones doble camara teleobjetivo", "Mejores Drones con Doble Cámara y Teleobjetivo Óptico (70mm y 166mm)", ["DJI Air 3S", "DJI Air 3", "DJI Mavic 3 Pro"]],
  ["drones-profesionales-fotografia", "drones-fotografia-nocturna-gran-sensor", "drones fotografia nocturna sensor 1 pulgada", "Mejores Drones para Fotografía Nocturna y Poca Luz (Sensor 1\" y 4/3)", ["DJI Air 3S", "DJI Mavic 3 Pro", "DJI Mavic 3 Classic", "Autel EVO Lite+", "Autel EVO Nano+"]],
  ["drones-profesionales-fotografia", "drones-inmobiliaria-inspeccion-tejados", "drones para inmobiliaria e inspeccion", "Mejores Drones para Fotografía Inmobiliaria, Obras e Inspección de Tejados", ["DJI Mini 4 Pro", "DJI Air 3S", "DJI Avata 2", "DJI Mavic 3 Classic"]],
  ["drones-camara-ultraligeros", "drones-grabar-deportes-ciclismo-running", "drones para grabar ciclismo y deportes", "Mejores Drones para Grabar Ciclismo MTB, Running y Deportes de Acción", ["HOVERAir X1 ProMax", "DJI Flip", "DJI Mini 4 Pro", "DJI Neo", "DJI Air 3S"]],
  ["drones-fpv-inmersivos", "drones-tiny-whoop-fpv-interiores", "drones tiny whoop fpv interiores", "Mejores Drones Tiny Whoop Brushless para Volar FPV en Interiores", ["BetaFPV Meteor75 Pro", "BetaFPV Cetus Pro", "BetaFPV Cetus X", "BetaFPV Aquila16"]],
  ["drones-fpv-inmersivos", "drones-cinewhoop-grabacion-interiores", "drones cinewhoop grabacion interiores", "Mejores Drones Cinewhoop con Protectores para Planos Secuencia en Interiores", ["DJI Avata 2", "GEPRC TinyGO 4K", "DJI Flip", "DJI Neo"]],
  ["drones-fpv-inmersivos", "mandos-radiocontrol-simulador-fpv-pc", "mandos radiocontrol simulador fpv pc", "Mejores Mandos Radiocontrol USB-C para Simuladores FPV en PC (Liftoff/Uncrashed)", ["RadioMaster Pocket ELRS", "RadioMaster Boxer", "DJI FPV Remote Controller 3", "BetaFPV LiteRadio 3"]],
  ["baterias-carga-energia", "cargadores-rapidos-usb-c-gan-drones", "cargadores rapidos usb c gan drones", "Mejores Cargadores Rápidos USB-C PD GaN (65W y 100W) para Hubs DJI", ["Anker Prime 67W GaN", "UGREEN Nexode 100W", "Anker Nano II 65W", "Cargador DJI 65W"]],
  ["baterias-carga-energia", "cargadores-coche-12v-baterias-dron", "cargadores coche 12v baterias dron", "Mejores Cargadores de Coche 12V USB-C PD para Cargar Baterías de Dron en Ruta", ["UGREEN Cargador Coche 130W PD", "Anker 67W Car Charger", "Hanatora Cargador Coche DJI", "Lykus Car Charger"]],
  ["baterias-carga-energia", "bolsas-ignifugas-baterias-lipo-avion", "bolsas ignifugas baterias lipo avion", "Mejores Bolsas Ignífugas LiPo para Transportar Baterías de Dron en Avión", ["Zeee LiPo Safe Bag", "Sunnylife LiPo Safe Bag 3 Baterías", "Ovonic LiPo Bag", "STARTRC LiPo Guard"]],
  ["filtros-optica-tarjetas-sd", "filtros-cpl-polarizados-drones-agua", "filtros cpl polarizados para drones", "Mejores Filtros CPL Polarizados para Eliminar Reflejos en Mar, Lagos y Cielo", ["Freewell CPL DJI Mini 4 Pro", "K&F Concept CPL Multicapa", "PolarPro Vivid ND/PL"]],
  ["filtros-optica-tarjetas-sd", "filtros-nd-variables-fijos-drones", "filtros nd variables vs fijos drones", "Filtros ND Variables (VND) vs Filtros ND Fijos para Drones: Cuáles Comprar", ["Freewell VND 2-5/6-9 Stops", "K&F Concept ND Fijos Kit", "Freewell All Day ND/PL"]],
  ["filtros-optica-tarjetas-sd", "protectores-gimbal-camara-dron", "protectores de gimbal y lente dron", "Mejores Protectores de Gimbal, Tapas de Lente y Filtros UV para Drones", ["Sunnylife Protector Gimbal Mini 4 Pro", "STARTRC Tapa Gimbal Air 3", "K&F Concept Filtro UV Protector"]],
  ["filtros-optica-tarjetas-sd", "lectores-tarjetas-microsd-usb-c-drones", "lectores tarjetas microsd usb c drones", "Mejores Lectores de Tarjetas MicroSD USB-C Rápidos para Móvil y Portátil", ["Anker Lector USB-C 2-en-1", "UGREEN Lector UHS-II USB-C", "SanDisk MobileMate USB 3.0"]],
  ["filtros-optica-tarjetas-sd", "discos-ssd-portatiles-editar-video-dron", "discos ssd portatiles video 4k dron", "Mejores Discos SSD Externos Portátiles para Copiar y Editar Vídeo 4K de Dron", ["SanDisk Extreme Portable SSD 1TB", "Samsung T7 Shield 2TB", "Crucial X9 Pro SSD"]],
  ["maletines-mochilas-transporte", "maletines-estancos-ip67-espuma-drones", "maletines estancos ip67 espuma drones", "Mejores Maletines Estancos IP67 con Espuma Precortada para Drones", ["Lykus Titan MM410", "Lykus Titan MA310", "Lekufee IP67", "Nanuk 915 Drone Case"]],
  ["maletines-mochilas-transporte", "bandoleras-estuches-compactos-dji-mini", "estuches compactos bandolera dji mini", "Mejores Fundas Bandolera y Estuches Ultracompactos para Drones Mini", ["Bolsa Bandolera Oficial DJI Mini", "Sunnylife Estuche Mini Body", "STARTRC Bandolera Rígida"]],
  ["maletines-mochilas-transporte", "correas-cuello-lanyard-mando-dron", "correas de cuello lanyard mando dron", "Mejores Correas de Cuello Lanyard con Anclaje CNC para DJI RC 2 y RC-N2", ["Sunnylife Correa CNC Aluminio", "STARTRC Lanyard Piel PU", "PGYTECH Correa Rápida"]],
  ["helices-repuestos-seguridad", "soportes-tablet-ipad-mando-dron", "soportes tablet ipad mando dron", "Mejores Soportes de Tablet y iPad para Mandos DJI RC-N2 y RC-N3", ["STARTRC Soporte Tablet Plegable", "Sunnylife Soporte iPad RC-N2", "Hanatora Tablet Holder"]],
  ["helices-repuestos-seguridad", "parasoles-protectores-pantalla-dji-rc", "parasoles protectores pantalla dji rc 2", "Mejores Parasoles Antirreflejos y Cristales Templados para DJI RC 2 y RC", ["Sunnylife Parasol 2-en-1 RC 2", "STARTRC Funda Silicona + Parasol", "BROTECT Cristal Mate Antirreflejos"]],
  ["helices-repuestos-seguridad", "trenes-aterrizaje-patas-elevadas-dron", "trenes aterrizaje patas plegables dron", "Mejores Trenes de Aterrizaje Elevados (Patas Plegables) para Césped y Arena", ["Sunnylife Patas Araña Mini 4 Pro", "STARTRC Tren Plegable Air 3", "PGYTECH Extensiones Aterrizaje"]],
  ["helices-repuestos-seguridad", "plataformas-aterrizaje-landing-pad-drones", "plataformas aterrizaje landing pad drones", "Mejores Plataformas Landing Pad Plegables y Lastradas para Playa y Campo", ["PGYTECH Landing Pad Pro 50cm", "STARTRC Landing Pad 75cm Piquetas", "Hoodman 90cm Lastrado"]],
  ["helices-repuestos-seguridad", "sujetadores-helices-silicona-transporte", "sujetadores helices silicona dron", "Mejores Sujetadores de Hélices de Silicona para Proteger Brazos en Mochila", ["STARTRC Sujetador Silicona Mini 4 Pro", "Sunnylife Correa Hélices Air 3", "Sujetador Oficial DJI"]],
  ["helices-repuestos-seguridad", "luces-estroboscopicas-vuelo-nocturno-dron", "luces estroboscopicas vuelo nocturno dron", "Mejores Luces Estroboscópicas LED Visibles a 5 km para Volar Dron de Noche", ["VIFLY Strobe", "Firehouse Technology Arc V", "STARTRC Luz Anticolisión LED"]],
  ["helices-repuestos-seguridad", "kits-herramientas-limpieza-mantenimiento-dron", "kits herramientas limpieza mantenimiento dron", "Mejores Kits de Destornilladores de Precisión y Limpieza Óptica para Drones", ["iFixit Essential Electronics Kit", "K&F Concept Kit Limpieza Lentes", "Pera de Aire Giottos Rocket"]],
];

// 14 brand pages
const BRANDS = [
  ["drones-camara-ultraligeros", "mejores-drones-dji-comparativa", "mejores drones dji comparativa", "Mejores Drones DJI: Comparativa de Toda la Gama Actual y Cuál Elegir", ["DJI Mini 4 Pro", "DJI Mini 4K", "DJI Flip", "DJI Neo", "DJI Air 3S", "DJI Mavic 3 Pro", "DJI Avata 2"]],
  ["drones-camara-ultraligeros", "mejores-drones-potensic-opiniones", "mejores drones potensic opiniones", "Mejores Drones Potensic en Amazon: Gama ATOM, T25 y A20 al Detalle", ["Potensic ATOM 4K", "Potensic ATOM SE", "Potensic ATOM LT", "Potensic T25", "Potensic A20"]],
  ["drones-principiantes-iniciacion", "mejores-drones-holy-stone", "mejores drones holy stone", "Mejores Drones Holy Stone en Amazon: Comparativa de Modelos GPS e Iniciación", ["Holy Stone HS900", "Holy Stone HS720G", "Holy Stone HS175D", "Holy Stone HS360S", "Holy Stone HS210"]],
  ["drones-profesionales-fotografia", "mejores-drones-autel-robotics", "mejores drones autel robotics", "Mejores Drones Autel Robotics: Serie EVO Nano+, EVO Lite+ y EVO II Pro V3", ["Autel EVO Lite+", "Autel EVO Nano+", "Autel EVO II Pro V3"]],
  ["drones-camara-ultraligeros", "mejores-drones-fimi-xiaomi", "mejores drones fimi xiaomi", "Mejores Drones FIMI (Ecosistema Xiaomi): X8 Mini V2, Mini 3 y X8 Pro", ["FIMI Mini 3", "FIMI X8 Mini V2", "FIMI X8 Pro", "FIMI X8 SE 2022 V2"]],
  ["drones-camara-ultraligeros", "mejores-drones-hoverair", "drones hoverair comparativa", "Drones HOVERAir en Amazon: Comparativa X1, X1 Pro y X1 ProMax", ["HOVERAir X1", "HOVERAir X1 ProMax"]],
  ["drones-profesionales-fotografia", "mejores-drones-ruko-bwine", "drones ruko y bwine opiniones", "Drones Ruko y Bwine en Amazon: Análisis de Modelos GPS de Gran Autonomía", ["Ruko F11GIM2", "Ruko F11PRO", "Bwine F7GB2"]],
  ["drones-fpv-inmersivos", "mejores-drones-betafpv", "mejores drones betafpv", "Mejores Drones y Kits FPV BetaFPV: Cetus Pro, Cetus X, Meteor75 y Aquila16", ["BetaFPV Cetus X", "BetaFPV Cetus Pro", "BetaFPV Meteor75 Pro", "BetaFPV Aquila16"]],
  ["drones-principiantes-iniciacion", "mejores-drones-deerc-snaptain-syma", "drones deerc snaptain syma opiniones", "Drones DEERC, Snaptain y SYMA: Guía de Modelos Económicos en Amazon", ["DEERC D20", "DEERC D10", "Snaptain S5C", "SYMA X500 Pro"]],
  ["maletines-mochilas-transporte", "accesorios-pgytech-drones", "accesorios y mochilas pgytech drones", "Mejores Accesorios y Mochilas PGYTECH para Drones DJI en Amazon", ["PGYTECH OneMo 2", "PGYTECH Landing Pad Pro", "PGYTECH Filtros ND", "PGYTECH OneGo Air"]],
  ["filtros-optica-tarjetas-sd", "filtros-freewell-drones-dji", "filtros freewell drones dji", "Filtros Freewell para Drones DJI: Guía de Kits All Day, Bright Day y VND", ["Freewell All Day Mini 4 Pro", "Freewell Bright Day Air 3S", "Freewell VND", "Freewell Avata 2"]],
  ["filtros-optica-tarjetas-sd", "filtros-kf-concept-drones", "filtros kf concept drones opiniones", "Filtros K&F Concept para Drones: Opiniones, Kits ND/CPL y Relación Calidad-Precio", ["K&F Concept ND Mini 4 Pro", "K&F Concept ND Mini 4K", "K&F Concept ND Air 3S"]],
  ["maletines-mochilas-transporte", "maletines-lykus-titan-lekufee-drones", "maletines lykus titan y lekufee drones", "Maletines Rígidos Lykus Titan y Lekufee IP67: Guía por Modelo de Dron", ["Lykus Titan MM410", "Lykus Titan MA310", "Lekufee IP67 Mini 4K", "Lekufee IP67 Avata 2"]],
  ["helices-repuestos-seguridad", "accesorios-sunnylife-startrc-drones", "accesorios sunnylife y startrc drones", "Mejores Accesorios Sunnylife y STARTRC para Drones DJI en Amazon", ["Sunnylife Parasol RC 2", "STARTRC Estuche EVA", "Sunnylife Tren Aterrizaje", "STARTRC Landing Pad"]],
];

// 24 vs-comparison
const VS_COMPARISONS = [
  ["drones-camara-ultraligeros", "dji-mini-4-pro-vs-dji-mini-4k", "dji mini 4 pro vs dji mini 4k", "DJI Mini 4 Pro vs DJI Mini 4K: Diferencias Reales y Cuál Comprar", ["DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "dji-mini-4-pro-vs-dji-mini-3", "dji mini 4 pro vs dji mini 3", "DJI Mini 4 Pro vs DJI Mini 3: ¿Merece la Pena Pagar la Diferencia?", ["DJI Mini 4 Pro", "DJI Mini 3"]],
  ["drones-camara-ultraligeros", "dji-flip-vs-dji-mini-4-pro", "dji flip vs dji mini 4 pro", "DJI Flip vs DJI Mini 4 Pro: Protectores Plegables o Sensores 360°", ["DJI Flip", "DJI Mini 4 Pro"]],
  ["drones-camara-ultraligeros", "dji-flip-vs-dji-neo", "dji flip vs dji neo", "DJI Flip vs DJI Neo: Comparativa de Drones Ultracompactos para Creadores", ["DJI Flip", "DJI Neo"]],
  ["drones-camara-ultraligeros", "dji-neo-vs-hoverair-x1", "dji neo vs hoverair x1", "DJI Neo vs HOVERAir X1 (y ProMax): ¿Qué Dron Selfie Autónomo Elegir?", ["DJI Neo", "HOVERAir X1", "HOVERAir X1 ProMax"]],
  ["drones-camara-ultraligeros", "dji-mini-4k-vs-potensic-atom", "dji mini 4k vs potensic atom", "DJI Mini 4K vs Potensic ATOM 4K: El Gran Duelo Sub-250g Calidad-Precio", ["DJI Mini 4K", "Potensic ATOM 4K"]],
  ["drones-camara-ultraligeros", "potensic-atom-vs-potensic-atom-se", "potensic atom vs potensic atom se", "Potensic ATOM (Gimbal 3 Ejes) vs ATOM SE (EIS): Diferencias Clave", ["Potensic ATOM 4K", "Potensic ATOM SE"]],
  ["drones-camara-ultraligeros", "dji-mini-4k-vs-dji-mini-2-se", "dji mini 4k vs dji mini 2 se", "DJI Mini 4K vs DJI Mini 2 SE: ¿Qué Cambia en Cámara 4K y Bitrate?", ["DJI Mini 4K", "DJI Mini 2 SE"]],
  ["drones-camara-ultraligeros", "potensic-atom-vs-fimi-x8-mini-v2", "potensic atom vs fimi x8 mini v2", "Potensic ATOM 4K vs FIMI X8 Mini V2: Comparativa de Alternativas a DJI", ["Potensic ATOM 4K", "FIMI X8 Mini V2"]],
  ["drones-camara-ultraligeros", "dji-mini-4k-vs-holy-stone-hs900", "dji mini 4k vs holy stone hs900", "DJI Mini 4K vs Holy Stone HS900: Comparativa de Vuelo, Alcance y Cámara", ["DJI Mini 4K", "Holy Stone HS900"]],
  ["drones-principiantes-iniciacion", "holy-stone-hs175d-vs-hs720g", "holy stone hs175d vs hs720g", "Holy Stone HS175D vs HS720G: ¿Cuál Elegir como Primer Dron GPS?", ["Holy Stone HS175D", "Holy Stone HS720G"]],
  ["drones-profesionales-fotografia", "dji-air-3s-vs-dji-air-3", "dji air 3s vs dji air 3", "DJI Air 3S vs DJI Air 3: Sensor de 1 Pulgada, LiDAR Nocturno y Novedades", ["DJI Air 3S", "DJI Air 3"]],
  ["drones-profesionales-fotografia", "dji-air-3s-vs-dji-mini-4-pro", "dji air 3s vs dji mini 4 pro", "DJI Air 3S vs DJI Mini 4 Pro: ¿Doble Cámara C1 o Ligereza C0 <250g?", ["DJI Air 3S", "DJI Mini 4 Pro"]],
  ["drones-profesionales-fotografia", "dji-air-3s-vs-dji-mavic-3-pro", "dji air 3s vs dji mavic 3 pro", "DJI Air 3S vs DJI Mavic 3 Pro: Comparativa para Fotografía Profesional", ["DJI Air 3S", "DJI Mavic 3 Pro"]],
  ["drones-profesionales-fotografia", "dji-air-3-vs-autel-evo-lite-plus", "dji air 3 vs autel evo lite plus", "DJI Air 3 vs Autel EVO Lite+: Duelo de Gama Media-Alta en Amazon", ["DJI Air 3", "Autel EVO Lite+"]],
  ["drones-camara-ultraligeros", "dji-mini-4-pro-vs-autel-evo-nano-plus", "dji mini 4 pro vs autel evo nano plus", "DJI Mini 4 Pro vs Autel EVO Nano+: Sensores y Color en Menos de 250g", ["DJI Mini 4 Pro", "Autel EVO Nano+"]],
  ["drones-profesionales-fotografia", "ruko-f11gim2-vs-potensic-atom", "ruko f11gim2 vs potensic atom", "Ruko F11GIM2 vs Potensic ATOM 4K: Peso, Normativa y Estabilización", ["Ruko F11GIM2", "Potensic ATOM 4K"]],
  ["drones-fpv-inmersivos", "dji-avata-2-vs-dji-fpv", "dji avata 2 vs dji fpv", "DJI Avata 2 vs DJI FPV: ¿Cinewhoop Seguro o Velocidad Acrobática?", ["DJI Avata 2", "DJI FPV Combo"]],
  ["drones-fpv-inmersivos", "dji-avata-2-vs-dji-mini-4-pro", "dji avata 2 vs dji mini 4 pro", "DJI Avata 2 vs DJI Mini 4 Pro: ¿Vuelo Inmersivo FPV o Cámara Estabilizada?", ["DJI Avata 2", "DJI Mini 4 Pro"]],
  ["drones-fpv-inmersivos", "betafpv-cetus-pro-vs-cetus-x", "betafpv cetus pro vs cetus x", "BetaFPV Cetus Pro vs Cetus X: ¿Con Qué Kit Empezar en FPV?", ["BetaFPV Cetus Pro", "BetaFPV Cetus X"]],
  ["helices-repuestos-seguridad", "mando-dji-rc-2-vs-dji-rc-n2", "dji rc 2 vs dji rc n2", "DJI RC 2 (Pantalla Integrada) vs DJI RC-N2 (Con Móvil): ¿Compensa el Combo?", ["DJI RC 2", "DJI RC-N2"]],
  ["filtros-optica-tarjetas-sd", "filtros-freewell-vs-kf-concept-drones", "freewell vs k&f concept filtros drones", "Filtros Freewell vs K&F Concept para Drones: Comparativa Óptica y Peso", ["Freewell All Day", "K&F Concept ND/CPL"]],
  ["filtros-optica-tarjetas-sd", "sandisk-extreme-vs-samsung-pro-plus-dron", "sandisk extreme vs samsung pro plus dron", "SanDisk Extreme vs Samsung PRO Plus V30: Mejor MicroSD para Drones 4K", ["SanDisk Extreme microSDXC", "Samsung PRO Plus microSDXC"]],
  ["maletines-mochilas-transporte", "maletin-lykus-titan-vs-mochila-pgytech", "maletin lykus titan vs mochila pgytech", "Maletín Rígido Lykus Titan IP67 vs Mochila PGYTECH: Qué Transporte Elegir", ["Lykus Titan MM410", "PGYTECH OneMo 2"]],
];

// 160 informational articles (20 per cluster × 8 clusters, Google Trends aligned, 0 overlap, 0 images)
const INFORMATIONAL = [
  // Cluster 1: drones-camara-ultraligeros (20)
  ["drones-camara-ultraligeros", "como-calcular-autonomia-real-dron", "como calcular autonomia real dron", "Cómo Calcular la Autonomía Real de un Dron según Viento y Batería", ["DJI Mini 4 Pro", "Batería Inteligente DJI Mini 4 Pro"]],
  ["drones-camara-ultraligeros", "marcado-clase-c0-c1-c2-drones-explicado", "marcado de clase c0 c1 c2 drones", "Qué Significa el Marcado de Clase C0, C1, C2 y C3 en Drones (EASA/AESA)", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-camara-ultraligeros", "por-que-importa-peso-249-gramos-dron", "por que drones pesan menos de 249 gramos", "Por Qué la Barrera de 249 Gramos Cambia Todo al Volar un Dron", ["DJI Mini 4K", "Potensic ATOM 4K"]],
  ["drones-camara-ultraligeros", "motores-brushless-vs-escobillas-drones", "motores brushless vs escobillas dron", "Motores Brushless (Sin Escobillas) vs Escobillas en Drones: Diferencias", ["Potensic ATOM SE", "Holy Stone HS175D"]],
  ["drones-camara-ultraligeros", "gimbal-3-ejes-vs-estabilizacion-eis-dron", "gimbal 3 ejes vs eis dron", "Gimbal Mecánico de 3 Ejes vs Estabilización Electrónica EIS en Drones", ["Potensic ATOM 4K", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "transmision-ocusync-o4-o3-o2-vs-wifi-dron", "ocusync vs wifi alcance drones", "Transmisión OcuSync (O4/O3/O2) vs WiFi 5GHz: Qué Alcance Real Esperar", ["DJI Mini 4 Pro", "DJI RC 2"]],
  ["drones-camara-ultraligeros", "diferencia-alcance-ce-vs-fcc-drones", "diferencia ce vs fcc alcance dron", "Alcance CE (Europa) vs FCC (América) en Drones: Por Qué Varía la Señal", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-camara-ultraligeros", "escala-beaufort-resistencia-viento-drones", "resistencia al viento drones escala beaufort", "Resistencia al Viento en Drones: Cómo Interpretar Niveles 4, 5 y 6 Beaufort", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-camara-ultraligeros", "volar-dron-montana-gran-altitud-densidad-aire", "volar dron en alta montana altitud", "Volar un Dron en Alta Montaña (Andes y Pirineos): Densidad del Aire y Altitud", ["DJI Air 3S", "Hélices Originales DJI"]],
  ["drones-camara-ultraligeros", "que-incluye-fly-more-combo-cuando-compensa", "que incluye fly more combo dji", "Qué Incluye un Pack Fly More Combo y Cuándo Merece la Pena Comprarlo", ["DJI Mini 4 Pro Fly More Combo", "DJI Mini 4K Fly More"]],
  ["drones-camara-ultraligeros", "diferencia-gps-glonass-galileo-drones", "gps glonass galileo satelites dron", "Cuántos Satélites GPS, Galileo y BeiDou Necesita un Dron para Despegar Seguro", ["Potensic ATOM 4K", "DJI Mini 4K"]],
  ["drones-camara-ultraligeros", "como-funciona-sensor-posicionamiento-optico-dron", "posicionamiento optico flujo visual dron", "Cómo Funciona el Flujo Óptico Inferior en Drones y Cuándo Falla sobre Agua", ["DJI Mini 4 Pro", "DJI Flip"]],
  ["drones-camara-ultraligeros", "checklist-comprobar-dron-nuevo-antes-volar", "que revisar al comprar dron nuevo", "Checklist de 12 Puntos al Comprar un Dron Nuevo Antes del Primer Despegue", ["DJI Mini 4K", "SanDisk Extreme microSDXC"]],
  ["drones-camara-ultraligeros", "cuanto-dura-vida-util-dron-consumo", "cuanto dura un dron vida util", "Cuántos Años Dura un Dron de Consumo y Qué Piezas Se Desgastan Primero", ["Hélices Originales DJI", "Batería Inteligente DJI"]],
  ["drones-camara-ultraligeros", "que-es-geofencing-zonas-geo-dji", "que es geofencing zonas geo dji", "Qué Es el Geofencing (Zonas GEO) en Drones y Cómo Desbloquear Autorizaciones", ["DJI Mini 4 Pro", "Autel EVO Nano+"]],
  ["drones-camara-ultraligeros", "sensores-obstaculos-que-no-detectan-drones", "que obstaculos no detectan sensores dron", "Qué Obstáculos NO Detectan los Sensores de un Dron (Cables, Ramas, Cristal)", ["DJI Mini 4 Pro", "Protector Hélices 360° DJI"]],
  ["drones-camara-ultraligeros", "como-elegir-primer-dron-segun-uso", "como elegir primer dron guia", "Guía Paso a Paso para Elegir tu Primer Dron según Nivel, Uso y Peso", ["DJI Mini 4K", "Potensic ATOM 4K"]],
  ["drones-camara-ultraligeros", "dji-care-refresh-como-funciona-compensa", "dji care refresh vale la pena", "DJI Care Refresh: Cómo Funciona, Qué Cubre (Flyaway/Agua) y Si Compensa", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-camara-ultraligeros", "diferencia-sensor-1-pulgada-1-1-3-1-2-3-drones", "tamano sensor cmos drones fotografia", "Tamaño de Sensor CMOS en Drones (4/3 vs 1\" vs 1/1.3\" vs 1/2.3\"): Impacto Real", ["DJI Air 3S", "DJI Mini 4 Pro"]],
  ["drones-camara-ultraligeros", "grabar-vertical-nativo-vs-recorte-dron", "grabacion vertical nativa vs recorte dron", "Grabación Vertical Nativa (Rotación de Gimbal) vs Recorte Digital en Drones", ["DJI Mini 4 Pro", "DJI Mini 3"]],

  // Cluster 2: drones-profesionales-fotografia (20) - Normativa AESA/EASA y Latam (Google Trends top!)
  ["drones-profesionales-fotografia", "como-registrarse-operador-drones-aesa-espana", "como registrarse operador drones aesa", "Cómo Registrarse Como Operador de Drones en AESA España Paso a Paso (Gratis)", ["DJI Mini 4K", "Placa Ignífuga Operador Dron"]],
  ["drones-profesionales-fotografia", "como-usar-enaire-drones-mapa-espana", "como usar mapa enaire drones", "Cómo Leer el Mapa ENAIRE Drones en España para Saber Dónde Volar Legalmente", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "normativa-drones-espana-real-decreto-uas", "normativa drones espana aesa", "Normativa de Drones en España (AESA / RD UAS): Clases, Límites y Multas", ["DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-profesionales-fotografia", "diferencias-subcategorias-a1-a2-a3-easa", "diferencias categorias a1 a2 a3 drones", "Subcategorías A1, A2 y A3 de Categoría Abierta EASA: Distancias y Exámenes", ["DJI Air 3S", "DJI Mavic 3 Pro"]],
  ["drones-profesionales-fotografia", "seguro-responsabilidad-civil-drones-obligatorio", "seguro obligatorio drones espana", "Seguro de Responsabilidad Civil para Drones: Cuándo Es Obligatorio y Coberturas", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "que-es-remote-id-identificacion-remota-drones", "que es remote id drones", "Remote ID (Identificación Remota Directa) en Drones: Qué Es y Quién Lo Exige", ["Dronetag BS Remote ID", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "volar-dron-ciudad-zona-urbana-ministerio-interior", "volar dron en ciudad espana permiso", "Requisitos para Volar un Dron en Zona Urbana y Aviso al Ministerio del Interior", ["DJI Mini 4 Pro", "DJI Flip"]],
  ["drones-profesionales-fotografia", "volar-dron-parques-nacionales-espacios-protegidos", "volar dron parques nacionales espana", "Volar Drones en Parques Nacionales, ZEPA y Red Natura 2000: Permisos y Sanciones", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "normativa-drones-mexico-afac-peso-licencia", "normativa drones mexico afac", "Normativa de Drones en México (AFAC / NOM-107): Registro, Peso 250g y Licencias", ["DJI Mini 4K", "DJI Mini 4 Pro"]],
  ["drones-profesionales-fotografia", "normativa-drones-colombia-aerocivil-rac-100", "normativa drones colombia aerocivil", "Normativa de Drones en Colombia (Aerocivil RAC 100): Categoría Abierta y Requisitos", ["DJI Mini 4 Pro", "Potensic ATOM 4K"]],
  ["drones-profesionales-fotografia", "normativa-drones-argentina-anac-registro", "normativa drones argentina anac", "Normativa de Drones en Argentina (ANAC): Clases de Peso, Registro y Vuelo Seguro", ["DJI Mini 4K", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "normativa-drones-chile-dgac-dan-151-91", "normativa drones chile dgac", "Normativa de Drones en Chile (DGAC DAN 151 y DAN 91): Zonas Pobladas y Registro", ["DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-profesionales-fotografia", "normativa-drones-peru-dgac-mtc-licencia", "normativa drones peru dgac mtc", "Normativa de Drones en Perú (DGAC / MTC): Registro, Acreditación y Zonas Restringidas", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "privacidad-rgpd-grabar-personas-playas-dron", "ley privacidad grabar personas playas dron", "Privacidad y RGPD al Grabar Personas, Casas o Playas con Dron sin Problemas Legales", ["DJI Mini 4 Pro", "DJI Neo"]],
  ["drones-profesionales-fotografia", "altura-maxima-legal-120-metros-agl-drones", "altura maxima legal volar dron 120 metros", "Regla de los 120 Metros AGL y Vuelo VLOS: Por Qué No Debes Perder de Vista tu Dron", ["DJI Air 3S", "VIFLY Strobe"]],
  ["drones-profesionales-fotografia", "como-sacar-certificado-piloto-a1-a3-a2-gratis", "como sacar licencia piloto drones a1 a3 gratis", "Cómo Obtener Gratis el Certificado de Piloto de Drones A1/A3 en AESA Paso a Paso", ["DJI Air 3S", "DJI Mavic 3 Classic"]],
  ["drones-profesionales-fotografia", "volar-dron-noche-requisitos-luz-verde-aesa", "requisitos volar dron de noche", "Requisitos Legales para Volar un Dron de Noche: Luz Verde Intermitente y Seguridad", ["VIFLY Strobe", "Firehouse Arc V"]],
  ["drones-profesionales-fotografia", "que-es-escenario-estandar-sts-01-sts-02-drones", "escenarios estandar sts 01 sts 02 drones", "Qué Son los Escenarios Estándar STS-01 y STS-02 para Operaciones Profesionales", ["DJI Mavic 3 Pro", "DJI Air 3S"]],
  ["drones-profesionales-fotografia", "como-etiquetar-placa-identificacion-dron-operador", "placa identificacion operador dron", "Dónde y Cómo Colocar tu Número de Operador UAS en el Chasis del Dron", ["DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-profesionales-fotografia", "normativa-drones-estados-unidos-faa-trust-part-107", "normativa drones estados unidos faa trust", "Normativa de Drones en EE.UU. (FAA): Examen TRUST Gratis, Registro 250g y Part 107", ["DJI Mini 4 Pro", "Dronetag BS Remote ID"]],

  // Cluster 3: drones-principiantes-iniciacion (20)
  ["drones-principiantes-iniciacion", "modos-palancas-mando-dron-modo-1-modo-2", "modos mando dron modo 1 modo 2", "Modos de Palancas del Mando de Dron (Modo 1, Modo 2 y Modo 3): Cuál Elegir", ["DJI Mini 4K", "Holy Stone HS175D"]],
  ["drones-principiantes-iniciacion", "primeros-ejercicios-pilotaje-dron-principiantes", "ejercicios aprender volar dron principiantes", "7 Ejercicios Prácticos para Dominar tu Primer Dron sin Estrellarlo", ["DJI Mini 4K", "Potensic ATOM SE"]],
  ["drones-principiantes-iniciacion", "como-configurar-altura-retorno-casa-rth-dron", "como configurar retorno a casa rth dron", "Cómo Configurar Correctamente la Altura de Retorno a Casa (RTH) y Evitar Choques", ["DJI Mini 4 Pro", "Potensic ATOM 4K"]],
  ["drones-principiantes-iniciacion", "diferencia-modos-cine-normal-sport-dron", "modos cine normal sport dron", "Modos de Vuelo Cine, Normal y Sport: Velocidades, Sensores y Cuándo Usar Cada Uno", ["DJI Mini 4 Pro", "DJI Mini 4K"]],
  ["drones-principiantes-iniciacion", "como-ajustar-curvas-expo-ganancia-gimbal-dron", "ajustar curvas expo suavidad gimbal dron", "Cómo Ajustar Curvas EXPO y Suavidad del Gimbal para Movimientos Cinematográficos", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-principiantes-iniciacion", "guia-quickshots-dronie-cohete-orbita-helice", "como usar quickshots dron dji", "Guía de QuickShots (Dronie, Cohete, Órbita, Hélice y Boomerang) sin Riesgos", ["DJI Mini 4K", "DJI Flip"]],
  ["drones-principiantes-iniciacion", "como-usar-activetrack-360-seguimiento-seguro", "como usar activetrack seguimiento dron", "Cómo Configurar ActiveTrack 360° para Seguimiento Fluido sin Chocar con Ramas", ["DJI Mini 4 Pro", "DJI Flip"]],
  ["drones-principiantes-iniciacion", "como-programar-rutas-waypoints-dron", "como crear rutas waypoints dron", "Cómo Programar Rutas Autónomas con Waypoints para Repetir el Mismo Plano Aéreo", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-principiantes-iniciacion", "como-despegar-aterrizar-dron-en-la-mano", "como despegar y aterrizar dron en la mano", "Cómo Despegar y Aterrizar un Dron en la Palma de la Mano de Forma Segura", ["DJI Flip", "DJI Neo", "PGYTECH Landing Pad Pro"]],
  ["drones-principiantes-iniciacion", "errores-comunes-primer-vuelo-dron-como-evitarlos", "errores comunes primer vuelo dron", "Los 10 Errores Más Frecuentes en el Primer Vuelo con Dron y Cómo Evitarlos", ["DJI Mini 4K", "Protector Hélices 360° DJI"]],
  ["drones-principiantes-iniciacion", "volar-dron-en-interiores-consejos-seguridad", "como volar dron en interiores casa", "Cómo Volar un Dron en Interiores sin GPS: Modo ATTI, Protectores e Iluminación", ["DJI Neo", "Ryze Tello", "Holy Stone HS210"]],
  ["drones-principiantes-iniciacion", "que-es-modo-atti-como-controlar-dron-sin-gps", "que es modo atti dron sin gps", "Qué Es el Modo ATTI (Sin GPS) y Cómo Recuperar el Control si Pierdes Satélites", ["DJI Mini 4K", "Potensic ATOM 4K"]],
  ["drones-principiantes-iniciacion", "que-es-modo-sin-cabeza-headless-mode-dron", "que es modo headless sin cabeza dron", "Qué Es el Modo Sin Cabeza (Headless Mode) en Drones de Iniciación y Por Qué Superarlo", ["Holy Stone HS175D", "DEERC D20"]],
  ["drones-principiantes-iniciacion", "como-orientar-antenas-mando-dron-mejor-senal", "como colocar antenas mando dron", "Cómo Orientar las Antenas del Mando para Evitar Pérdidas de Señal a Distancia", ["DJI RC 2", "DJI Mini 4K"]],
  ["drones-principiantes-iniciacion", "como-programar-dron-educativo-scratch-python", "programar dron scratch python educacion", "Cómo Enseñar Programación a Niños y Estudiantes con Drones en Scratch y Python", ["Ryze Tello", "Holy Stone HS210"]],
  ["drones-principiantes-iniciacion", "diferencia-dron-juguete-vs-dron-gps-serio", "diferencia dron juguete vs dron gps", "Dron de Juguete (<60 €) vs Dron GPS Brushless: Qué Cambia en Estabilidad y Cámara", ["Potensic ATOM LT", "DEERC D20"]],
  ["drones-principiantes-iniciacion", "como-volar-dron-con-seguridad-cerca-aves-gaviotas", "evitar ataques pajaros gaviotas dron", "Cómo Evitar Ataques de Gaviotas y Aves Rapaces al Volar tu Dron (Maniobra Vertical)", ["DJI Mini 4K", "DJI Mini 4 Pro"]],
  ["drones-principiantes-iniciacion", "checklist-prevuelo-piloto-dron-paso-a-paso", "checklist prevuelo piloto dron", "Checklist Prevuelo Profesional en 60 Segundos Antes de Cada Despegue", ["PGYTECH Landing Pad Pro", "SanDisk Extreme microSDXC"]],
  ["drones-principiantes-iniciacion", "como-usar-modo-mastershots-edicion-rapida", "como funciona mastershots dji", "Cómo Sacar Partido a MasterShots y Grabaciones Automáticas para Viajes", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["drones-principiantes-iniciacion", "como-entrenar-vuelo-inverso-dron-hacia-ti", "controlar dron volando hacia ti orientacion", "Cómo Dominar la Orientación Inversa Cuando el Dron Vuela de Frente Hacia Ti", ["DJI Mini 4K", "Holy Stone HS175D"]],

  // Cluster 4: drones-fpv-inmersivos (20)
  ["drones-fpv-inmersivos", "diferencia-modos-fpv-angle-horizon-acro", "diferencia modo angle horizon acro fpv", "Modos de Vuelo FPV Explicados: Angle, Horizon y Modo Manual Acro Real", ["BetaFPV Cetus X", "DJI Avata 2"]],
  ["drones-fpv-inmersivos", "cuantas-horas-simulador-fpv-antes-volar-acro", "horas simulador fpv aprender modo acro", "Cuántas Horas de Simulador FPV Necesitas Antes de Volar en Modo Acro Real", ["RadioMaster Pocket ELRS", "DJI FPV Remote Controller 3"]],
  ["drones-fpv-inmersivos", "mejores-simuladores-fpv-pc-liftoff-uncrashed", "simuladores fpv pc liftoff uncrashed velocidrone", "Guía de Simuladores FPV (Liftoff, Uncrashed, VelociDrone y DRL): Cuál Elegir", ["RadioMaster Pocket ELRS", "BetaFPV Cetus X"]],
  ["drones-fpv-inmersivos", "como-evitar-mareo-cinetosis-gafas-fpv", "evitar mareo gafas fpv drones", "Cómo Evitar el Mareo (Cinetosis) al Usar Gafas FPV por Primera Vez", ["DJI Goggles 3", "DJI Avata 2"]],
  ["drones-fpv-inmersivos", "que-es-expresslrs-elrs-como-vincular-dron", "que es elrs expresslrs como bindear", "Qué Es ExpressLRS (ELRS 2.4GHz) y Cómo Vincular (Bindear) tu Dron y Emisora", ["RadioMaster Pocket ELRS", "BetaFPV Meteor75 Pro"]],
  ["drones-fpv-inmersivos", "video-fpv-digital-dji-o3-o4-vs-analogico", "fpv digital vs analogico diferencias", "Vídeo FPV Digital (DJI O4/O3, Walksnail) vs Analógico 5.8GHz: Latencia y Coste", ["DJI Avata 2", "DJI Goggles 3"]],
  ["drones-fpv-inmersivos", "guia-basica-betaflight-principiantes-arm-osd", "guia basica betaflight principiantes", "Guía Básica de Betaflight para Principiantes: ARM, Modos, OSD y Rates", ["BetaFPV Cetus X", "BetaFPV Meteor75 Pro"]],
  ["drones-fpv-inmersivos", "que-es-turtle-mode-flip-over-after-crash-fpv", "que es turtle mode dron fpv", "Qué Es el Modo Tortuga (Turtle Mode) en Drones FPV y Cuándo NO Usarlo", ["DJI Avata 2", "BetaFPV Cetus Pro"]],
  ["drones-fpv-inmersivos", "normativa-legal-volar-dron-fpv-observador-vlos", "normativa legal volar dron fpv gafas", "Normativa Legal para Volar con Gafas FPV: El Papel Obligatorio del Observador VLOS", ["DJI Avata 2", "DJI Goggles 3"]],
  ["drones-fpv-inmersivos", "movimientos-cinematograficos-fpv-dive-orbita", "movimientos cinematograficos dron fpv", "6 Movimientos Cinematográficos con Cinewhoop FPV: Dive, Órbita y Fly-Through", ["DJI Avata 2", "Skyreat ND Avata 2"]],
  ["drones-fpv-inmersivos", "que-es-gyroflow-estabilizar-video-fpv", "como usar gyroflow estabilizar video fpv", "Cómo Estabilizar Vídeos FPV sin Recorte Excesivo con Gyroflow y Datos del Giroscopio", ["DJI Avata 2", "SanDisk Extreme microSDXC"]],
  ["drones-fpv-inmersivos", "como-ajustar-tension-sticks-acelerador-fpv", "ajustar tension palancas mando fpv", "Cómo Ajustar la Tensión del Stick de Acelerador (Throttle) en Mandos FPV", ["DJI FPV Remote Controller 3", "RadioMaster Pocket ELRS"]],
  ["drones-fpv-inmersivos", "diferencia-baterias-fpv-1s-2s-4s-6s-c-rating", "baterias lipo fpv 1s 2s 4s 6s significado", "Baterías FPV Explicadas (1S, 2S, 4S, 6S, LiHV y Tasa C): Guía para Principiantes", ["BetaFPV Cetus X", "Zeee LiPo Safe Bag"]],
  ["drones-fpv-inmersivos", "como-configurar-rates-betaflight-suavidad-fpv", "como configurar rates betaflight fpv", "Cómo Configurar Rates en Betaflight para Pasar de Vuelo Nervioso a Fluidez Cine", ["BetaFPV Meteor75 Pro", "RadioMaster Pocket ELRS"]],
  ["drones-fpv-inmersivos", "diferencia-dron-cinewhoop-freestyle-long-range", "diferencia cinewhoop freestyle long range fpv", "Cinewhoop vs Freestyle 5 Pulgadas vs Long Range: Tipos de Drones FPV", ["DJI Avata 2", "GEPRC TinyGO 4K"]],
  ["drones-fpv-inmersivos", "como-elegir-angulo-inclinacion-camara-fpv", "angulo inclinacion camara dron fpv", "Qué Ángulo de Inclinación (Uptilt) Poner en tu Cámara FPV según Velocidad", ["DJI Avata 2", "BetaFPV Cetus X"]],
  ["drones-fpv-inmersivos", "como-recuperar-dron-fpv-perdido-buzzer-dvr", "como encontrar dron fpv perdido", "Cómo Encontrar un Dron FPV Caído Usando el Vídeo DVR de las Gafas y Buzzer", ["DJI Goggles 3", "BetaFPV Cetus X"]],
  ["drones-fpv-inmersivos", "diferencia-control-pinch-vs-thumb-mando-fpv", "agarre pinch vs thumb mando dron fpv", "Agarre Pinch (Pinza) vs Thumb (Pulgares) en Mandos FPV: Precisión y Ergonomía", ["RadioMaster Pocket ELRS", "DJI FPV Remote Controller 3"]],
  ["drones-fpv-inmersivos", "grabar-interiores-inmobiliaria-one-shot-fpv", "grabar interiores one shot dron fpv", "Cómo Planificar un Plano Secuencia One-Shot en Interiores con Cinewhoop FPV", ["DJI Avata 2", "GEPRC TinyGO 4K"]],
  ["drones-fpv-inmersivos", "antenas-fpv-rhcp-vs-lhcp-polarizacion", "antenas fpv rhcp vs lhcp diferencia", "Antenas FPV (RHCP vs LHCP y Omnidireccional vs Patch): Qué Mejora la Señal", ["DJI Goggles 3", "DJI Avata 2"]],

  // Cluster 5: baterias-carga-energia (20)
  ["baterias-carga-energia", "que-hacer-bateria-dron-hinchada-riesgos", "bateria dron hinchada que hacer", "Batería de Dron Hinchada: Causas Químicas, Riesgo de Incendio y Cómo Reciclarla", ["Zeee LiPo Safe Bag", "Batería Inteligente DJI Mini 4 Pro"]],
  ["baterias-carga-energia", "a-que-porcentaje-guardar-baterias-dron-almacenamiento", "porcentaje almacenamiento baterias dron", "A Qué Porcentaje Guardar las Baterías de un Dron (40%–60% y Autodescarga)", ["Batería Inteligente DJI Mini 4 Pro", "Zeee LiPo Safe Bag"]],
  ["baterias-carga-energia", "como-volar-dron-invierno-frio-baterias", "volar dron con frio nieve invierno", "Cómo Volar un Dron en Invierno y Bajo Cero sin Caídas Súbitas de Voltaje", ["Batería Inteligente DJI Mini 4 Pro", "Sunnylife LiPo Guard"]],
  ["baterias-carga-energia", "como-leer-ciclos-carga-voltaje-celdas-dron", "ciclos carga voltaje celdas bateria dron", "Cómo Interpretar Ciclos de Carga y Desequilibrio de Voltaje por Celda (mV)", ["Batería Inteligente DJI Mini 4 Pro", "Hanatora Cargador Paralelo LCD"]],
  ["baterias-carga-energia", "por-que-no-descargar-bateria-dron-debajo-20", "por que no bajar bateria dron 20 por ciento", "Por Qué Nunca Debes Apurar una Batería de Dron por Debajo del 20% en Vuelo", ["Batería Inteligente DJI Mini 4 Pro", "Centro de Carga Bidireccional DJI"]],
  ["baterias-carga-energia", "cuantos-vatios-usb-c-pd-necesita-hub-dji", "cuantos vatios cargador usb c pd dji", "Cuántos Vatios (30W, 65W o 100W) USB-C PD Necesita tu Hub de Carga DJI", ["Anker Prime 67W GaN", "UGREEN Nexode 100W GaN"]],
  ["baterias-carga-energia", "como-despertar-bateria-dron-hibernacion-profunda", "bateria dron no carga hibernacion", "Mi Batería de Dron No Carga ni Enciende: Cómo Sacarla del Modo Hibernación", ["Centro de Carga Bidireccional DJI", "Anker Prime 67W GaN"]],
  ["baterias-carga-energia", "cuantas-baterias-necesitas-jornada-rodaje-viaje", "cuantas baterias dron necesito viaje", "Cuántas Baterías Necesitas Realmente para un Viaje o Jornada de Fotografía", ["DJI Mini 4 Pro Fly More Combo", "Jackery Explorer 300 Plus"]],
  ["baterias-carga-energia", "baterias-originales-vs-compatibles-terceros-dron", "baterias originales vs genericas dron", "Baterías Originales vs Compatibles en Drones: Riesgos de Firmware y Caídas", ["Batería Inteligente DJI Mini 4 Pro", "Batería DJI Air 3S"]],
  ["baterias-carga-energia", "como-funciona-acumulacion-energia-hub-dji", "funcion acumulacion energia hub dji", "Cómo Funciona la Acumulación de Energía del Hub DJI para Sumar Minutos de Vuelo", ["Hub de Carga DJI Air 3", "Centro de Carga Bidireccional DJI"]],
  ["baterias-carga-energia", "carga-secuencial-vs-carga-paralela-baterias-dron", "carga secuencial vs paralela baterias dron", "Carga Secuencial vs Carga Paralela en Drones: Diferencias de Tiempo y Salud LiPo", ["Hanatora Cargador Paralelo LCD", "Centro de Carga Bidireccional DJI"]],
  ["baterias-carga-energia", "diferencia-baterias-lipo-vs-li-ion-drones", "bateria lipo vs li ion drones", "Baterías LiPo vs Li-Ion en Drones Modernos: Densidad Energética y Descarga", ["Batería Inteligente DJI Mini 4 Pro", "Batería DJI Avata 2"]],
  ["baterias-carga-energia", "como-calcular-wh-bateria-dron-limite-avion", "como calcular wh bateria dron avion", "Cómo Calcular los Vatios-Hora (Wh) de tus Baterías de Dron para Pasar Controles", ["Zeee LiPo Safe Bag", "Batería DJI Air 3S"]],
  ["baterias-carga-energia", "carga-baterias-dron-en-coche-sin-danar-alternador", "cargar baterias dron en el coche", "Cómo Cargar Baterías de Dron en el Coche o Camper con Seguridad (12V PD vs Inversor)", ["UGREEN Cargador Coche 130W PD", "Jackery Explorer 300 Plus"]],
  ["baterias-carga-energia", "bateria-caliente-despues-volar-cuando-cargar", "cuando cargar bateria dron despues de volar", "Por Qué Debes Esperar a que Enfríe la Batería del Dron Antes de Ponerla a Cargar", ["Centro de Carga Bidireccional DJI", "Batería DJI Avata 2"]],
  ["baterias-carga-energia", "bateria-estandar-vs-bateria-plus-249g-dji", "bateria plus dji mini 4 pro peso legal", "Batería Estándar vs Batería Plus en DJI Mini: Autonomía Extra frente a Pérdida de C0", ["Batería Inteligente DJI Mini 4 Pro", "DJI Mini 4 Pro"]],
  ["baterias-carga-energia", "como-reciclar-baterias-dron-seguridad-punto-limpio", "como reciclar baterias lipo dron", "Cómo Descargar y Reciclar de Forma Segura Baterías de Dron Viejas o Dañadas", ["Zeee LiPo Safe Bag", "Sunnylife LiPo Guard"]],
  ["baterias-carga-energia", "carga-solar-baterias-dron-senderismo-acampada", "cargar dron con placa solar camping", "Cargar Baterías de Dron con Paneles Solares y Estaciones Portátiles en Expediciones", ["Jackery Explorer 300 Plus", "EcoFlow RIVER 2"]],
  ["baterias-carga-energia", "mantenimiento-bateria-mando-dji-rc-2-autonomia", "cuanto dura bateria mando dji rc 2", "Autonomía y Cuidado de la Batería Interna del Mando DJI RC 2 y RC-N2", ["DJI RC 2", "Anker Prime 67W GaN"]],
  ["baterias-carga-energia", "como-ahorrar-bateria-en-vuelo-contra-viento", "como ahorrar bateria dron con viento", "Cómo Ahorrar Batería Volando con Viento: Altitud, Velocidad Óptima y Retorno", ["DJI Mini 4 Pro", "DJI Air 3S"]],

  // Cluster 6: filtros-optica-tarjetas-sd (20)
  ["filtros-optica-tarjetas-sd", "configuracion-camara-dron-video-cinematografico", "configuracion camara dron video cinematografico", "Configuración Ideal de Cámara en Drones para Vídeo Cinematográfico (ISO, FPS, WB)", ["Freewell All Day 6-Pack Mini 4 Pro", "DJI Mini 4 Pro"]],
  ["filtros-optica-tarjetas-sd", "regla-180-grados-obturacion-tabla-filtros-nd", "regla 180 grados filtros nd dron", "Regla de los 180 Grados y Tabla Práctica de Qué Filtro ND Usar (ND8 a ND128)", ["Freewell All Day 6-Pack Mini 4 Pro", "K&F Concept ND4-ND64 CPL"]],
  ["filtros-optica-tarjetas-sd", "como-grabar-editar-d-log-m-hlg-10-bits-dron", "como usar d log m hlg dron", "Cómo Exponer y Etalonar D-Log M y HLG de 10 Bits Paso a Paso (DaVinci y CapCut)", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["filtros-optica-tarjetas-sd", "fotografia-aerea-raw-dng-vs-jpeg-horquillado-aeb", "fotografia aerea raw aeb hdr dron", "Fotografía Aérea en RAW (DNG) y Horquillado AEB de 5 Disparos para Máximo Rango", ["DJI Air 3S", "SanDisk Extreme microSDXC"]],
  ["filtros-optica-tarjetas-sd", "como-evitar-efecto-gelatina-jello-moire-flicker", "evitar efecto gelatina jello video dron", "Cómo Eliminar el Efecto Gelatina (Jello), Moiré y Parpadeo 50/60Hz en Vídeo Aéreo", ["Freewell All Day 6-Pack", "Hélices Originales DJI"]],
  ["filtros-optica-tarjetas-sd", "composicion-fotografia-aerea-planos-cenitales", "composicion fotografia aerea consejos", "Composición en Fotografía Aérea: Planos Cenitales Top-Down, Líneas Guía y Escala", ["DJI Air 3S", "DJI Mini 4 Pro"]],
  ["filtros-optica-tarjetas-sd", "como-hacer-panoramicas-esfera-360-dron-nitidas", "como hacer panoramicas 180 360 dron", "Cómo Hacer Panorámicas de 180°, Gran Angular y Esfera 360° Perfectas con Dron", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["filtros-optica-tarjetas-sd", "como-hacer-hyperlapse-aereo-dia-y-noche", "como hacer hyperlapse con dron", "Cómo Grabar Hyperlapses Aéreos (Libre, Círculo, Rumbo y Waypoints) sin Saltos", ["DJI Air 3S", "Freewell All Day 6-Pack"]],
  ["filtros-optica-tarjetas-sd", "fotografia-larga-exposicion-nocturna-con-dron", "fotografia nocturna larga exposicion dron", "Fotografía Nocturna y Larga Exposición con Dron: Estelas de Luz y Control de Ruido", ["DJI Air 3S", "DJI Mavic 3 Pro"]],
  ["filtros-optica-tarjetas-sd", "velocidad-microsd-v30-u3-a2-exfat-video-4k", "que tarjeta microsd necesita dron 4k", "Qué Significan V30, U3, A2 y exFAT al Elegir una Tarjeta MicroSD para Vídeo 4K", ["SanDisk Extreme microSDXC 256GB", "Samsung PRO Plus microSDXC"]],
  ["filtros-optica-tarjetas-sd", "como-usar-histograma-cebras-sobreexposicion-dron", "como usar histograma cebras dron", "Cómo Usar el Histograma y las Cebras de Sobreexposición en la Pantalla del Dron", ["DJI RC 2", "Freewell All Day 6-Pack"]],
  ["filtros-optica-tarjetas-sd", "codec-h264-vs-h265-hevc-videos-dron", "h264 vs h265 video dron cual elegir", "Códec H.264 vs H.265 (HEVC) en Drones: Calidad, Peso de Archivo y Edición", ["SanDisk Extreme Portable SSD 1TB", "DJI Mini 4 Pro"]],
  ["filtros-optica-tarjetas-sd", "como-formatear-microsd-dentro-del-dron", "como formatear tarjeta sd en dron", "Por Qué Siempre Debes Formatear la MicroSD Desde el Propio Dron (y No en Windows)", ["SanDisk Extreme microSDXC", "Lexar Silver Plus 1066x"]],
  ["filtros-optica-tarjetas-sd", "como-usar-filtro-cpl-polarizado-orientacion-agua", "como ajustar filtro cpl polarizado dron", "Cómo Girar y Calibrar un Filtro CPL Polarizado en el Dron Antes de Despegar", ["Freewell CPL", "K&F Concept ND/CPL"]],
  ["filtros-optica-tarjetas-sd", "diferencia-12mp-vs-48mp-quad-bayer-drones", "fotos 12mp vs 48mp dron diferencia", "Modo 12 MP vs 48 MP (Quad Bayer) en Drones: Cuándo Ganas Detalle y Cuándo Pierdes Luz", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["filtros-optica-tarjetas-sd", "hora-dorada-hora-azul-planificar-luz-aerea", "mejor hora luz fotografia aerea dron", "Hora Dorada, Hora Azul y Planificación Solar para Fotografía Aérea Profesional", ["DJI Air 3S", "Freewell Bright Day Air 3S"]],
  ["filtros-optica-tarjetas-sd", "balance-blancos-manual-kelvin-video-aereo", "balance de blancos manual video dron", "Por Qué Bloquear el Balance de Blancos Manual (Kelvin) Evita Cambios de Color en Vuelo", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["filtros-optica-tarjetas-sd", "flujo-trabajo-copia-seguridad-edicion-4k-viaje", "como pasar videos dron movil editar", "Flujo de Trabajo Rápido para Descargar, Respaldar y Editar Vídeos 4K de Dron en Viaje", ["Anker Lector USB-C 2-en-1", "SanDisk Extreme Portable SSD"]],
  ["filtros-optica-tarjetas-sd", "como-limpiar-lente-camara-filtros-nd-sin-rayar", "como limpiar lente camara dron filtros", "Cómo Limpiar la Lente del Gimbal y Filtros ND sin Dañar el Recubrimiento Antirreflejo", ["K&F Concept Kit Limpieza Lentes", "Pera de Aire Giottos"]],
  ["filtros-optica-tarjetas-sd", "teleobjetivo-70mm-compresion-perspectiva-aerea", "como usar teleobjetivo 70mm dron", "Cómo Aprovechar el Teleobjetivo 70 mm en Fotografía Aérea: Compresión y Paralaje", ["DJI Air 3S", "DJI Mavic 3 Pro"]],

  // Cluster 7: maletines-mochilas-transporte (20)
  ["maletines-mochilas-transporte", "como-viajar-en-avion-con-dron-normativa-iata", "como llevar dron en avion equipaje mano", "Cómo Viajar en Avión con un Dron: Normativa IATA, Cabina y Baterías LiPo", ["Zeee LiPo Safe Bag", "PGYTECH OneMo 2 25L"]],
  ["maletines-mochilas-transporte", "aerolineas-politica-drones-iberia-ryanair-latam", "llevar dron ryanair iberia vueling latam", "Política de Drones en Iberia, Ryanair, Vueling, Air Europa, LATAM y Aeroméxico", ["Zeee LiPo Safe Bag", "Sunnylife Bolsa Combo"]],
  ["maletines-mochilas-transporte", "paises-donde-esta-prohibido-entrar-con-dron", "paises prohibido llevar dron aduanas", "Países Donde Está Prohibido o Restringido Entrar con Dron en Aduanas", ["Lykus Titan MM410", "DJI Mini 4 Pro"]],
  ["maletines-mochilas-transporte", "como-proteger-gimbal-joysticks-en-mochila", "proteger gimbal palancas dron viaje", "Cómo Proteger el Gimbal, las Hélices y los Sticks del Mando al Viajar de Mochilero", ["STARTRC Sujetador Silicona", "Sunnylife Protector Gimbal"]],
  ["maletines-mochilas-transporte", "precauciones-volar-dron-mar-playa-salitre", "volar dron en la playa mar salitre", "Precauciones Críticas al Volar un Dron sobre el Mar, Playas y Arena Magnética", ["PGYTECH Landing Pad Pro", "Lykus Titan MM410"]],
  ["maletines-mochilas-transporte", "humedad-niebla-lluvia-ligera-codigo-ip-drones", "puede volar un dron con lluvia niebla", "Humedad, Niebla, Punto de Rocío y Lluvia Ligera: Qué Pasa si Se Moja tu Dron", ["Lykus Titan MM410", "Lekufee IP67"]],
  ["maletines-mochilas-transporte", "maletin-rigido-ip67-vs-mochila-dron-cual-elegir", "maletin rigido vs mochila dron", "Maletín Rígido IP67 vs Mochila Fotográfica para Dron: Ventajas según tu Viaje", ["Lykus Titan MM410", "PGYTECH OneMo 2 25L"]],
  ["maletines-mochilas-transporte", "que-llevar-mochila-piloto-dron-senderismo", "que llevar mochila dron senderismo", "Lista de Equipo Ligero para Llevar tu Dron en Rutas de Trekking y Montaña", ["PGYTECH OneMo 2 25L", "PGYTECH Landing Pad Pro"]],
  ["maletines-mochilas-transporte", "como-pasar-control-seguridad-aeropuerto-dron", "pasar control seguridad aeropuerto dron", "Cómo Pasar el Control de Seguridad del Aeropuerto con Dron y Baterías sin Retrasos", ["Zeee LiPo Safe Bag", "Lykus Titan MM410"]],
  ["maletines-mochilas-transporte", "calor-extremo-verano-sobrecalentamiento-dron", "volar dron con calor extremo verano", "Cómo Evitar el Sobrecalentamiento del Dron y del Mando en Verano y Desierto", ["Sunnylife Parasol 2-en-1 RC 2", "Lykus Titan MA310"]],
  ["maletines-mochilas-transporte", "almacenamiento-largo-plazo-dron-humedad-silice", "como guardar dron meses sin usar", "Cómo Guardar tu Dron Varios Meses sin Uso: Baterías, Bolsas de Sílice y Gimbal", ["Lykus Titan MM410", "Zeee LiPo Safe Bag"]],
  ["maletines-mochilas-transporte", "como-transportar-dron-en-moto-bicicleta-vibraciones", "llevar dron en moto bicicleta mochila", "Cómo Transportar un Dron en Moto o Bicicleta Protegiendo los Motores del Gimbal", ["Lowepro DroneGuard BP 250", "PGYTECH OneMo 2"]],
  ["maletines-mochilas-transporte", "grabar-desde-barco-movimiento-rth-dinamico", "volar dron desde un barco en movimiento", "Cómo Despegar y Aterrizar un Dron Desde un Barco en Movimiento sin Perder el RTH", ["PGYTECH Landing Pad Pro", "DJI Mini 4 Pro"]],
  ["maletines-mochilas-transporte", "proteger-dron-arena-desierto-polvo-fino", "proteger dron arena desierto polvo", "Cómo Proteger Motores Brushless y Gimbal en Desiertos y Playas con Arena Fina", ["PGYTECH Landing Pad Pro 75cm", "Pera de Aire Giottos"]],
  ["maletines-mochilas-transporte", "cuanto-pesa-equipaje-dron-fly-more-vuelos-lowcost", "peso dron fly more equipaje cabina", "Peso y Medidas Reales de un Kit Fly More Combo para Cabina en Vuelos Low-Cost", ["Sunnylife Bolsa Combo", "DJI Mini 4 Pro"]],
  ["maletines-mochilas-transporte", "etiquetas-contacto-seguridad-maletin-dron-viaje", "identificar dron maletin viaje perdida", "Cómo Marcar tu Dron y Tarjeta MicroSD con Datos de Contacto por si Se Extravía", ["Lykus Titan MM410", "SanDisk Extreme microSDXC"]],
  ["maletines-mochilas-transporte", "grabar-bajo-nieve-paisajes-blancos-exposicion", "volar grabar dron en nieve exposicion", "Volar y Grabar en Nieve con Dron: Exposición +1 EV, Condensación y Despegue Seguro", ["PGYTECH Landing Pad Pro", "Freewell All Day 6-Pack"]],
  ["maletines-mochilas-transporte", "que-significa-certificacion-ip67-maletines-dron", "que significa ip67 maletin dron", "Qué Significa Realmente IP67 y Válvula de Presión en Maletines Rígidos de Dron", ["Lykus Titan MM410", "Lekufee IP67"]],
  ["maletines-mochilas-transporte", "como-organizar-espuma-precortada-maletin-dron", "organizar maletin espuma dron accesorios", "Cómo Organizar tu Maletín Rígido con Filtros ND, Cables, Hélices y Baterías", ["Lykus Titan MM410", "STARTRC Estuche EVA"]],
  ["maletines-mochilas-transporte", "seguro-viaje-robo-dano-accidental-dron-extranjero", "asegurar dron robo viaje extranjero", "Cómo Proteger tu Dron ante Robo o Daños Accidentales en Viajes Internacionales", ["DJI Mini 4 Pro", "Lykus Titan MM410"]],

  // Cluster 8: helices-repuestos-seguridad (20)
  ["helices-repuestos-seguridad", "como-calibrar-brujula-dron-cuando-hacerlo", "como calibrar brujula dron", "Cuándo y Cómo Calibrar la Brújula del Dron (y Por Qué NO Hacerlo en Cada Vuelo)", ["DJI Mini 4 Pro", "Potensic ATOM 4K"]],
  ["helices-repuestos-seguridad", "como-calibrar-imu-dron-horizonte-inclinado", "como calibrar imu dron horizonte inclinado", "Cómo Calibrar la IMU del Dron en Frío para Corregir Derivas y Horizonte Inclinado", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["helices-repuestos-seguridad", "cuando-cambiar-helices-dron-marcas-a-b", "cuando cambiar helices dron marcas", "Cuándo Cambiar las Hélices de un Dron, Cómo Identificar A/B y Par de Apriete", ["Hélices Originales DJI Mini 4 Pro", "iFixit Essential Electronics Kit"]],
  ["helices-repuestos-seguridad", "como-limpiar-arena-motores-brushless-gimbal", "como limpiar arena motor dron gimbal", "Cómo Limpiar Arena o Polvo de un Motor Brushless y del Gimbal sin Dañarlos", ["Pera de Aire Giottos", "K&F Concept Kit Limpieza"]],
  ["helices-repuestos-seguridad", "solucion-errores-dji-fly-gimbal-compass-sd", "errores dji fly soluciones gimbal compass", "Solución a los Errores Más Buscados de DJI Fly: Gimbal Overloaded, Compass y SD Slow", ["SanDisk Extreme microSDXC", "Hélices Originales DJI"]],
  ["helices-repuestos-seguridad", "que-es-indice-kp-tormentas-solares-drones", "indice kp tormenta solar drones", "Qué Es el Índice Kp Geomagnético y Cómo Afectan las Tormentas Solares al GPS del Dron", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["helices-repuestos-seguridad", "mejores-apps-meteorologia-viento-pilotos-dron", "apps viento clima drones uav forecast windy", "Cómo Usar UAV Forecast, Windy y ENAIRE para Planificar Vuelos Seguros sin Rachas", ["DJI Mini 4K", "DJI Air 3S"]],
  ["helices-repuestos-seguridad", "que-hacer-perdida-senal-flyaway-recuperar-dron", "que hacer si mi dron pierde senal flyaway", "Qué Hacer Ante Pérdida de Señal o Flyaway y Cómo Recuperar Coordenadas en Flight Log", ["DJI Mini 4 Pro", "DJI RC 2"]],
  ["helices-repuestos-seguridad", "como-actualizar-firmware-dron-y-baterias", "como actualizar firmware dron baterias", "Cómo Actualizar Correctamente el Firmware del Dron, Mando y Cada Batería Individual", ["DJI RC 2", "Batería Inteligente DJI Mini 4 Pro"]],
  ["helices-repuestos-seguridad", "como-calibrar-gimbal-dron-corregir-vibraciones", "como calibrar gimbal dron vibraciones", "Cómo Calibrar el Gimbal del Dron y Revisar las Gomas Antivibración Tras un Golpe", ["DJI Mini 4 Pro", "Hélices Originales DJI"]],
  ["helices-repuestos-seguridad", "dron-cayo-al-agua-que-hacer-rescate-urgente", "que hacer si mi dron cae al agua", "Mi Dron Cayó al Agua Dulce o Salada: Pasos de Rescate Inmediato y Qué NO Hacer", ["Lykus Titan MM410", "iFixit Essential Electronics Kit"]],
  ["helices-repuestos-seguridad", "como-quitar-tornillo-helice-pasado-barrido", "como sacar tornillo helice dron barrido", "Cómo Quitar un Tornillo de Hélice Barrido en un Dron Mini sin Romper el Brazo", ["iFixit Essential Electronics Kit", "Hélices Originales DJI Mini 4 Pro"]],
  ["helices-repuestos-seguridad", "por-que-suena-mas-fuerte-dron-desbalanceo-helices", "por que mi dron vibra hace ruido raro", "Por Qué tu Dron Vibra o Suena Distinto: Diagnóstico de Hélices y Ejes de Motor", ["Master Airscrew Stealth", "Hélices Originales DJI"]],
  ["helices-repuestos-seguridad", "mantenimiento-preventivo-dron-cada-20-vuelos", "mantenimiento preventivo dron lista", "Plan de Mantenimiento Preventivo del Dron Cada 20 Vuelos para Evitar Fallos en Aire", ["K&F Concept Kit Limpieza", "Hélices Originales DJI"]],
  ["helices-repuestos-seguridad", "como-usar-find-my-drone-buscar-dron-perdido", "como usar buscar mi dron dji", "Cómo Usar 'Buscar mi Dron' (Find My Drone) con Pitido Acústico, Mapa y Luz LED", ["DJI Mini 4 Pro", "VIFLY Strobe"]],
  ["helices-repuestos-seguridad", "interferencias-magneticas-puentes-coches-hormigon", "interferencia magnetica dron despegar", "Por Qué Jamás Debes Despegar un Dron Sobre Hormigón Armado, Capó de Coche o Puentes", ["PGYTECH Landing Pad Pro", "DJI Mini 4K"]],
  ["helices-repuestos-seguridad", "como-calibrar-joysticks-mando-rc-drift", "calibrar sticks mando dron deriva", "Cómo Calibrar las Palancas (Joysticks) del Mando RC Cuando el Dron Deriva Solo", ["DJI RC 2", "DJI Mini 4K"]],
  ["helices-repuestos-seguridad", "como-saber-si-dron-segunda-mano-esta-vinculado", "comprar dron segunda mano comprobar cuenta dji", "Guía para Comprar un Dron de Segunda Mano: Desvinculación de Cuenta, Ciclos y Siniestros", ["DJI Mini 4 Pro", "DJI Air 3S"]],
  ["helices-repuestos-seguridad", "como-guardar-descargar-registros-vuelo-flight-logs", "exportar registros de vuelo flight logs dron", "Cómo Exportar y Analizar Registros de Vuelo (Flight Logs) para Auditoría o Garantía", ["DJI RC 2", "SanDisk Extreme microSDXC"]],
  ["helices-repuestos-seguridad", "como-reducir-ruido-dron-sin-perder-estabilidad", "como hacer dron mas silencioso", "Cómo Reducir el Ruido Acústico de tu Dron: Hélices, Altitud y Modo Cine", ["Master Airscrew Stealth", "Hélices Originales DJI Mini 4 Pro"]],
];

function makeMetaDesc(type, subtype, title, kw, models) {
  if (type === "transactional") {
    const mStr = models.slice(0, 2).join(" y ");
    if (subtype === "single-product") {
      return `Análisis técnico de ${models[0]}: cámara, autonomía real, peso y comparativa frente a ${models[1] || "sus rivales"} en Amazon España y USA/Latam.`;
    }
    if (subtype === "vs-comparison") {
      return `Comparativa directa ${models[0]} vs ${models[1]}: tabla de autonomía, cámara 4K, alcance, normativa y cuál comprar en Amazon.`;
    }
    return `Guía de ${kw}: comparamos ${mStr} y los mejores modelos reales en Amazon España y USA/Latam con pros, contras y precios.`;
  }
  return `Guía práctica en español sobre ${kw}: pasos técnicos verificados, tabla de referencia, errores comunes y consejos de vuelo seguro en MiDron.top.`;
}

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Assemble raw transactional (180) and informational (160)
const rawTx = [
  ...TOP_RANKINGS.map((x) => ({ cluster: x[0], slug: x[1], primaryKeyword: x[2], title: x[3], amazonBrandsModels: x[4], transactionalSubtype: "top-ranking" })),
  ...SINGLE_PRODUCTS.map((x) => ({ cluster: x[0], slug: x[1], primaryKeyword: x[2], title: x[3], amazonBrandsModels: x[4], transactionalSubtype: "single-product" })),
  ...PRODUCT_TYPES.map((x) => ({ cluster: x[0], slug: x[1], primaryKeyword: x[2], title: x[3], amazonBrandsModels: x[4], transactionalSubtype: "product-type" })),
  ...BRANDS.map((x) => ({ cluster: x[0], slug: x[1], primaryKeyword: x[2], title: x[3], amazonBrandsModels: x[4], transactionalSubtype: "brand" })),
  ...VS_COMPARISONS.map((x) => ({ cluster: x[0], slug: x[1], primaryKeyword: x[2], title: x[3], amazonBrandsModels: x[4], transactionalSubtype: "vs-comparison" })),
].map((x) => ({
  ...x,
  type: "transactional",
  requiresImage: Boolean(IMAGE_BRIEFS[x.slug]),
  uniqueVisualBrief: IMAGE_BRIEFS[x.slug] || null,
  minWords: 1100,
  targetWords: "1200-1800",
}));

const rawInfo = INFORMATIONAL.map((x) => ({
  cluster: x[0],
  slug: x[1],
  primaryKeyword: x[2],
  title: x[3],
  amazonBrandsModels: x[4],
  transactionalSubtype: null,
  type: "informational",
  requiresImage: false,
  uniqueVisualBrief: null,
  minWords: 850,
  targetWords: "900-1300",
}));

if (rawTx.length !== 180) throw new Error(`Expected 180 TX, got ${rawTx.length}`);
if (rawInfo.length !== 160) throw new Error(`Expected 160 INFO, got ${rawInfo.length}`);

// Select Day-1 Indexed (20% of 340 = 68):
// 36 transactional (all 20 with images + 16 key pillars/models ensuring balanced clusters)
// + 32 informational (4 per cluster)
const day1Set = new Set();

// 1) All 20 requiresImage transactional items MUST be Day-1
for (const item of rawTx) {
  if (item.requiresImage) day1Set.add(item.slug);
}

// 2) Add remaining top-rankings not yet in day1Set (3 of them)
for (const item of rawTx) {
  if (item.transactionalSubtype === "top-ranking" && !day1Set.has(item.slug)) {
    day1Set.add(item.slug);
  }
}

// 3) Balance transactional Day-1 up to 36 (ensuring each cluster has 4–5 Day-1 TX items)
const txCountByCluster = new Map(CLUSTERS.map((c) => [c, 0]));
for (const item of rawTx) {
  if (day1Set.has(item.slug)) {
    txCountByCluster.set(item.cluster, (txCountByCluster.get(item.cluster) || 0) + 1);
  }
}

const desiredTxPerCluster = new Map([
  ["drones-camara-ultraligeros", 7],
  ["drones-profesionales-fotografia", 5],
  ["drones-principiantes-iniciacion", 4],
  ["drones-fpv-inmersivos", 4],
  ["baterias-carga-energia", 4],
  ["filtros-optica-tarjetas-sd", 4],
  ["maletines-mochilas-transporte", 4],
  ["helices-repuestos-seguridad", 4],
]);

// Pick highest-value non-image tx per cluster (brand, vs-comparison, single-product)
const subtypePriority = { brand: 1, "vs-comparison": 2, "single-product": 3, "product-type": 4, "top-ranking": 0 };
for (const c of CLUSTERS) {
  const candidates = rawTx
    .filter((x) => x.cluster === c && !day1Set.has(x.slug))
    .sort((a, b) => subtypePriority[a.transactionalSubtype] - subtypePriority[b.transactionalSubtype]);
  const target = desiredTxPerCluster.get(c) || 4;
  for (const cand of candidates) {
    if ((txCountByCluster.get(c) || 0) >= target) break;
    day1Set.add(cand.slug);
    txCountByCluster.set(c, (txCountByCluster.get(c) || 0) + 1);
  }
}

// If any cluster had more than desired (because of requiresImage), top up or verify exact 36 TX
let txDay1Count = rawTx.filter((x) => day1Set.has(x.slug)).length;
while (txDay1Count < 36) {
  const next = rawTx.find((x) => !day1Set.has(x.slug));
  if (!next) break;
  day1Set.add(next.slug);
  txDay1Count++;
}

// 4) Pick 4 informational articles per cluster = 32 Day-1 INFO (total Day-1 = 36 + 32 = 68)
for (const c of CLUSTERS) {
  const infos = rawInfo.filter((x) => x.cluster === c).slice(0, 4);
  for (const inf of infos) day1Set.add(inf.slug);
}

// Separate Day-1 and Vault pools
const allRaw = [...rawTx, ...rawInfo];
const day1Items = allRaw
  .filter((x) => day1Set.has(x.slug))
  .sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });

const vaultTxByCluster = new Map(CLUSTERS.map((c) => [c, rawTx.filter((x) => x.cluster === c && !day1Set.has(x.slug))]));
const vaultInfoByCluster = new Map(CLUSTERS.map((c) => [c, rawInfo.filter((x) => x.cluster === c && !day1Set.has(x.slug))]));

// Round-Robin Anti-Cannibalization Interleaving for the 272 Vault items
const vaultOrdered = [];
let pickTx = true;
let clusterCursor = 0;
let guard = 0;
while (vaultOrdered.length < 272 && guard < 5000) {
  guard++;
  const poolMap = pickTx ? vaultTxByCluster : vaultInfoByCluster;
  let picked = null;
  for (let attempt = 0; attempt < CLUSTERS.length; attempt++) {
    const c = CLUSTERS[(clusterCursor + attempt) % CLUSTERS.length];
    const arr = poolMap.get(c);
    if (arr && arr.length > 0) {
      picked = arr.shift();
      clusterCursor = (clusterCursor + attempt + 1) % CLUSTERS.length;
      break;
    }
  }
  if (!picked) {
    const altMap = pickTx ? vaultInfoByCluster : vaultTxByCluster;
    for (let attempt = 0; attempt < CLUSTERS.length; attempt++) {
      const c = CLUSTERS[(clusterCursor + attempt) % CLUSTERS.length];
      const arr = altMap.get(c);
      if (arr && arr.length > 0) {
        picked = arr.shift();
        clusterCursor = (clusterCursor + attempt + 1) % CLUSTERS.length;
        break;
      }
    }
  }
  if (picked) vaultOrdered.push(picked);
  pickTx = !pickTx;
}

if (day1Items.length !== 68) throw new Error(`Expected 68 Day-1, got ${day1Items.length}`);
if (vaultOrdered.length !== 272) throw new Error(`Expected 272 Vault, got ${vaultOrdered.length}`);

// Schedule 272 vault items uniformly across 120 days (68/month = 20% monthly => 2-3/day)
// Over 120 days: 32 days get 3 items, 88 days get 2 items (32*3 + 88*2 = 96 + 176 = 272)
const vaultScheduled = [];
let vIdx = 0;
for (let day = 1; day <= 120; day++) {
  // Spread the 32 triple-days evenly across 120 days
  const countToday = Math.floor((day * 272) / 120) - Math.floor(((day - 1) * 272) / 120);
  const releaseAt = addDays(LAUNCH_DATE, day);
  for (let k = 0; k < countToday && vIdx < vaultOrdered.length; k++) {
    vaultScheduled.push({ ...vaultOrdered[vIdx++], seoStatus: "vault", releaseAt });
  }
}

const combined = [
  ...day1Items.map((x) => ({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE })),
  ...vaultScheduled,
];

// Build safe relatedClusterSlugs (strictly pointing ONLY to items with releaseAt <= own releaseAt)
const day1ByCluster = new Map(CLUSTERS.map((c) => [c, []]));
for (const item of combined) {
  if (item.seoStatus === "indexed") {
    day1ByCluster.get(item.cluster).push(item.slug);
  }
}

const finalPlan = combined.map((item, idx) => {
  const sameClusterEligible = combined
    .filter((other) => other.slug !== item.slug && other.cluster === item.cluster && other.releaseAt <= item.releaseAt)
    .slice(0, 4)
    .map((o) => o.slug);

  const crossPillar = day1Items.find((d) => d.cluster !== item.cluster && d.transactionalSubtype === "top-ranking")?.slug;
  const relatedClusterSlugs = [...new Set([...sameClusterEligible, ...(crossPillar ? [crossPillar] : [])])].slice(0, 5);

  const secondaryKeywords = [
    ...item.amazonBrandsModels.slice(0, 3).map((m) => m.toLowerCase()),
    "amazon espana",
    "drones fotografia aerea",
  ];

  const searchIntentSummary =
    item.type === "transactional"
      ? `Intención comercial (${item.transactionalSubtype}) centrada en ${item.primaryKeyword} con modelos reales en Amazon`
      : `Intención informativa educativa y técnica sobre ${item.primaryKeyword} para pilotos hispanohablantes`;

  return {
    id: idx + 1,
    type: item.type,
    transactionalSubtype: item.transactionalSubtype,
    cluster: item.cluster,
    slug: item.slug,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords,
    searchIntentSummary,
    title: item.title,
    metaDescription: makeMetaDesc(item.type, item.transactionalSubtype, item.title, item.primaryKeyword, item.amazonBrandsModels),
    relatedClusterSlugs,
    amazonBrandsModels: item.amazonBrandsModels,
    minWords: item.minWords,
    targetWords: item.targetWords,
    requiresImage: item.requiresImage,
    uniqueVisualBrief: item.uniqueVisualBrief,
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    status: "pending",
  };
});

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const compact = "[\n" + finalPlan.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n";
fs.writeFileSync(OUT_PATH, compact, "utf8");
console.log(`Generated data/seo-plan.json with ${finalPlan.length} entries.`);
