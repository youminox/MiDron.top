import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#ece0d8] px-5 py-24 sm:px-6 sm:py-28">
      <div className="max-w-xl rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#c8101a]">
          Error 404 · Ruta fuera de alcance
        </p>
        <h1 className="ravel-h mt-4 text-4xl sm:text-5xl">Página no encontrada.</h1>
        <p className="mt-4 text-base text-[#100d0c]/75">
          La guía o modelo que buscas no está disponible en esta ruta. Puedes volver a la portada,
          explorar el catálogo completo o usar nuestro comparador interactivo de drones.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn text-base">
            Ir al inicio
          </Link>
          <Link href="/comparador-drones/" className="more">
            Abrir comparador de drones
          </Link>
        </div>
      </div>
    </section>
  );
}
