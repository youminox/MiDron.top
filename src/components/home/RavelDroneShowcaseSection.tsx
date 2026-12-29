"use client";

import { useEffect, useRef } from "react";
import { scrollToComparator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelDroneShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="drones" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Flight Path Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="showcase-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos gamas.
          <br />
          Un horizonte real.
        </h2>

        {/* Row 1: Ultraligero <249g Clase C0 */}
        <article id="ultraligero-c0" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de dron ultraligero plegable menor de 249 gramos clase C0 con estabilizador mecánico de 3 ejes y cámara 4K"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Topographic background circles */}
              <circle cx="300" cy="300" r="175" fill="none" stroke="#100d0c" strokeOpacity="0.08" strokeWidth="2" />
              <circle cx="300" cy="300" r="120" fill="none" stroke="#c8101a" strokeOpacity="0.16" strokeWidth="2" strokeDasharray="8 8" />

              {/* Foldable arms */}
              <line x1="155" y1="190" x2="445" y2="410" stroke="#100d0c" strokeWidth="18" strokeLinecap="round" />
              <line x1="445" y1="190" x2="155" y2="410" stroke="#100d0c" strokeWidth="18" strokeLinecap="round" />

              {/* Four brushless rotors */}
              {[
                [150, 188],
                [450, 188],
                [150, 412],
                [450, 412],
              ].map(([cx, cy], idx) => (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="58" fill="#ece0d8" fillOpacity="0.72" stroke="#c8101a" strokeWidth="4" />
                  <circle cx={cx} cy={cy} r="14" fill="#100d0c" />
                </g>
              ))}

              {/* Central fuselage */}
              <rect x="252" y="218" width="96" height="164" rx="34" fill="#100d0c" />
              <circle cx="300" cy="248" r="22" fill="#c8101a" />
              <circle cx="300" cy="248" r="10" fill="#ece0d8" />

              {/* Badge < 249g */}
              <rect x="195" y="458" width="210" height="36" rx="18" fill="#100d0c" />
              <text
                x="300"
                y="481"
                textAnchor="middle"
                fill="#ece0d8"
                fontSize="16"
                fontWeight="900"
                fontFamily="monospace"
              >
                CLASE C0 · &lt; 249 G
              </text>
            </svg>
          </div>

          <div className="row-copy">
            <h3>El Ultraligero.</h3>
            <p>
              Menos de 249 gramos, etiqueta europea C0 y grabación 4K estabilizada en 3 ejes.
              Modelos como DJI Mini 4 Pro, Mini 4K, DJI Flip y Potensic ATOM para viajar sin
              exámenes complejos y despegar en segundos.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToComparator({ weightFilter: "sub250" })}
                className="btn text-base"
              >
                Filtrar drones &lt; 250 g
              </button>
            </div>
          </div>
        </article>

        {/* Row 2: Doble Cámara Pro Fotografía Aérea */}
        <article id="doble-camara-pro" className="row">
          <div
            ref={visual2Ref}
            className="row-visual row-second-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de dron semiprofesional con doble cámara gran angular y teleobjetivo medio, sensor CMOS de 1 pulgada y sensores omnidireccionales"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#100d0c"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Cobalt horizon wave graphic */}
              <path
                d="M44 370 Q180 310 300 355 T556 335 L556 516 L44 516 Z"
                fill="#0a2a9c"
                fillOpacity="0.48"
              />

              {/* Heavy dual-camera chassis */}
              <line x1="130" y1="215" x2="470" y2="215" stroke="#ece0d8" strokeWidth="14" strokeLinecap="round" />
              <circle cx="130" cy="215" r="46" fill="none" stroke="#c8101a" strokeWidth="5" />
              <circle cx="470" cy="215" r="46" fill="none" stroke="#c8101a" strokeWidth="5" />

              {/* Gimbal & Dual Optics */}
              <rect x="220" y="185" width="160" height="145" rx="30" fill="#ece0d8" />
              <circle cx="272" cy="256" r="34" fill="#100d0c" />
              <circle cx="272" cy="256" r="16" fill="#0a2a9c" />
              <circle cx="338" cy="256" r="24" fill="#100d0c" />
              <circle cx="338" cy="256" r="11" fill="#c8101a" />

              {/* Spec pill */}
              <rect x="165" y="438" width="270" height="38" rx="19" fill="#c8101a" />
              <text
                x="300"
                y="462"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="15"
                fontWeight="900"
                fontFamily="monospace"
              >
                CMOS 1&quot; · 10-BIT D-LOG M
              </text>
            </svg>
          </div>

          <div
            className="row-copy row-second-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>El Pro Aéreo.</h3>
            <p>
              Sensor de 1 pulgada o 4/3, teleobjetivo medio de 70 mm, resistencia real a rachas de
              viento nivel 6 y hasta 45 minutos de vuelo. DJI Air 3S, Mavic 3 Pro y Autel EVO Lite+
              diseñados para fotografía profesional.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToComparator({ budgetFilter: "pro" })}
                className="btn text-base"
              >
                Comparar gama pro
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
