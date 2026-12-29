# MiDron.top

Guía especializada en español sobre drones y fotografía aérea para principiantes, aficionados y profesionales. Incluye una portada interactiva basada en **Ravel Scroll Film** adaptada al vuelo aéreo (escenario fijado por scroll a 60fps con curva cúbica monótona de Hermite, riel rotatorio y estela roja SVG auto-dibujable), un **Comparador Interactivo de Drones** (autonomía real, cámara 4K, alcance, peso legal C0/C1/C2 y presupuesto) y **340 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Comparador Interactivo de Drones (`/comparador-drones/` y Home `#comparador`):** 28 modelos reales de Amazon (DJI, Potensic, Autel, Holy Stone, FIMI, HOVERAir, Ruko, BetaFPV, Ryze y DEERC) con filtros en tiempo real por autonomía, resolución de cámara, alcance, peso/clase AESA-Latam y presupuesto, más comparativa cara a cara (hasta 3 modelos) y simulación de pack Fly More.
- **340 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **180 artículos transaccionales** (`16 top-ranking`, `88 single-product`, `38 product-type`, `14 brand`, `24 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **160 artículos informativos** enfocados en tendencias reales de búsqueda en español (normativa AESA/EASA C0–C4, ENAIRE Drones, Latam AFAC/Aerocivil/ANAC/DGAC, viajar en avión con baterías LiPo IATA, regla de 180° y filtros ND, D-Log M 10-bit, calibración IMU/brújula, errores DJI Fly y pilotaje FPV) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **68 artículos activos el Día 1 (20%)** + **272 artículos en bóveda (80%)** liberándose automáticamente en goteo diario uniforme (~2–3/día, 68/mes = 20% mensual) durante 120 días en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms` bloqueo):** conectado a Supabase (`midron-chat`, `midron_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 340 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (340 artículos, 20 WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
