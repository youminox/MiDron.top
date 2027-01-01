"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatFetchedAtES } from "@/lib/amazon-creators-client";

export interface RecommendedChatProduct {
  id?: string;
  title: string;
  badge?: string;
  reason?: string;
  asin?: string | null;
  url: string;
  image_url?: string | null;
  country?: "ES" | "US";
  live?: boolean;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: RecommendedChatProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor especializado en drones de MiDron.top. Cuéntame tu presupuesto, si buscas menos de 250 gramos (Clase C0), fotografía aérea 4K o FPV, y te recomiendo el mejor dron y accesorios en Amazon además de resolver dudas de normativa AESA/Latam, filtros ND o calibración.";

const INITIAL_SUGGESTIONS = [
  "¿DJI Mini 4K o Potensic ATOM 4K como primer dron de menos de 250g?",
  "¿Qué filtro ND y tarjeta microSD necesito para grabar en 4K/60fps?",
  "¿Qué requisitos exige AESA para volar un dron menor de 250 gramos?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("midron-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("midron_visitor_id");
      if (!vid) {
        vid = `md-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("midron_visitor_id", vid);
      }
      setVisitorId(vid);
      const savedSess = localStorage.getItem("midron_chat_session_id");
      if (savedSess) setSessionId(savedSess);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    const activeRegion = detectUserAmazonRegion();
    setRegion(activeRegion);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem("midron_chat_session_id", data.session_id);
          } catch {
            // ignore
          }
        }
        const recommendedProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as RecommendedChatProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recommendedProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestro Comparador Interactivo en MiDron.top/comparador-drones/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba nuestro Comparador de Drones en MiDron.top/comparador-drones/ para filtrar por autonomía, cámara, alcance, peso y presupuesto.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor experto de drones y fotografía aérea en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiDron IA</span>
        </button>
      ) : (
        <div className="flex h-[min(560px,calc(100dvh-6rem))] max-h-[calc(100vh-6rem)] w-[min(calc(100vw-2rem),410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl sm:w-[min(calc(100vw-2.5rem),410px)]">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Experto · MiDron.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Drones, cámara 4K, normativa y accesorios ·{" "}
                {region === "ES" ? "Amazon.es" : "Amazon.com"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => {
              const products = m.recommended_products || [];
              const anyLiveES = products.some(
                (p) => p.live === true && p.country === "ES" && Boolean(p.price_display)
              );
              const firstFetched = anyLiveES
                ? formatFetchedAtES(products.find((p) => p.fetched_at)?.fetched_at)
                : null;

              return (
                <div
                  key={idx}
                  className={`flex flex-col gap-2 ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap break-words ${
                      m.role === "user"
                        ? "bg-[#c8101a] text-white"
                        : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                    }`}
                  >
                    {m.content}
                  </div>

                  {m.role === "assistant" && products.length > 0 && (
                    <div className="w-full max-w-[94%] space-y-2">
                      {products.map((prod, pIdx) => {
                        const imgKey = `${idx}-${pIdx}-${prod.asin || prod.title}`;
                        const showImage = Boolean(prod.image_url && !brokenImages[imgKey]);
                        const showLivePrice = Boolean(
                          prod.live === true &&
                            prod.country === "ES" &&
                            prod.price_display &&
                            !prod.is_out_of_stock
                        );

                        return (
                          <div
                            key={imgKey}
                            className="flex items-center gap-3 rounded-2xl border border-[#100d0c]/12 bg-white p-2.5 shadow-sm transition-colors hover:border-[#c8101a]/50"
                          >
                            {showImage && (
                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-1"
                              >
                                <img
                                  src={prod.image_url!}
                                  alt={prod.title}
                                  loading="lazy"
                                  onError={() =>
                                    setBrokenImages((prev) => ({
                                      ...prev,
                                      [imgKey]: true,
                                    }))
                                  }
                                  className="h-full w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1">
                                {prod.badge && (
                                  <span className="inline-block rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                    {prod.badge}
                                  </span>
                                )}
                                {showLivePrice && prod.in_stock && (
                                  <span className="inline-block rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
                                    ✓ En stock
                                  </span>
                                )}
                                {prod.live === true &&
                                  prod.country === "ES" &&
                                  prod.is_out_of_stock && (
                                    <span className="inline-block rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                              </div>

                              <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                {prod.title}
                              </p>

                              {prod.reason && (
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#100d0c]/65">
                                  {prod.reason}
                                </p>
                              )}

                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                {showLivePrice ? (
                                  <div className="flex flex-wrap items-baseline gap-1.5">
                                    <span className="font-mono text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {prod.savings_percentage &&
                                      prod.savings_percentage > 0 && (
                                        <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                          -{prod.savings_percentage}%
                                        </span>
                                      )}
                                  </div>
                                ) : (
                                  <span className="font-mono text-[10px] font-bold text-[#0a2a9c]">
                                    {prod.country === "US" ? "Amazon.com" : "Amazon.es"}
                                  </span>
                                )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="inline-flex items-center justify-center rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                >
                                  {showLivePrice ? "Ver oferta →" : "Ver en Amazon →"}
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {firstFetched && (
                        <p className="px-1 text-[10px] text-[#100d0c]/55">
                          Precios Amazon.es al {firstFetched} (sujetos a cambios).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Analizando drones, normativa y stock en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consulta modelo, normativa o filtro ND..."
              className="min-w-0 flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-base text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
