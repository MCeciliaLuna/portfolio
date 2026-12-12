import React, { useEffect, useRef } from "react";
import data from "../db/data.js";
import { markLoaderPlayed } from "../utils/loaderState";
import { STAIN_DROPS, computeStain } from "../utils/stain";
import "./Loader.css";

// Loader del wireframe v1.0 (animación 1): una capa tinta con el lema se recorta con la misma
// mancha de pintura que Entrevista. La mancha crece desde el centro, queda quieta y se retira
// mientras el loader se desvanece. Tiempos: 1,3 s creciendo, 0,9 s quieta y 1,0 s retirándose.
const GROW_MS = 1300;
const HOLD_MS = 900;
const OUT_MS = 1000;
const TOTAL_MS = GROW_MS + HOLD_MS + OUT_MS; // 3,2 s
const FAILSAFE_MS = 9000; // si la animación no corre (pestaña en segundo plano, error), se quita igual
const STAIN_ID = "loader-stain";

const clamp01 = (n) => Math.min(Math.max(n, 0), 1);
// Curva cúbica de entrada y salida, la misma del wireframe
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const Loader = ({ onDone }) => {
  const rootRef = useRef(null);
  const inkRef = useRef(null);
  const pathRef = useRef(null);
  const dropRefs = useRef([]);
  const [firstLine, secondLine] = data.contact.claim.split(", ");

  useEffect(() => {
    markLoaderPlayed();
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden"; // sin scroll mientras tapa la pantalla

    const startedAt = performance.now();
    let frame = 0;
    let finished = false;

    const finish = () => {
      if (finished) {
        return;
      }
      finished = true;
      onDone();
    };

    const draw = (q) => {
      const root = rootRef.current;
      if (!root) {
        return;
      }
      const W = root.offsetWidth || window.innerWidth;
      const H = root.offsetHeight || window.innerHeight;
      const { d, drops } = computeStain(W, H, W / 2, H / 2, q);
      pathRef.current?.setAttribute("d", d);
      dropRefs.current.forEach((circle, i) => {
        const drop = drops[i];
        if (circle && drop) {
          circle.setAttribute("cx", drop.cx.toFixed(1));
          circle.setAttribute("cy", drop.cy.toFixed(1));
          circle.setAttribute("r", drop.r.toFixed(1));
        }
      });
    };

    const tick = (now) => {
      const t = now - startedAt;
      let q = 0;
      let opacity = 1;
      if (t < GROW_MS) {
        q = easeInOut(t / GROW_MS);
      } else if (t < GROW_MS + HOLD_MS) {
        q = 1;
      } else {
        const u = clamp01((t - GROW_MS - HOLD_MS) / OUT_MS);
        q = 1 - easeInOut(u);
        opacity = 1 - clamp01((u - 0.3) / 0.5); // se desvanece mientras la mancha se retira
      }
      draw(q);
      if (rootRef.current) {
        rootRef.current.style.opacity = opacity.toFixed(3);
      }

      if (t >= TOTAL_MS) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    // Primer cuadro sin mancha (q = 0) para que el lema no se vea antes de recortarse
    draw(0);
    if (inkRef.current) {
      inkRef.current.style.clipPath = `url(#${STAIN_ID})`;
    }
    frame = requestAnimationFrame(tick);
    const failsafe = setTimeout(finish, FAILSAFE_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(failsafe);
      html.style.overflow = previousOverflow;
    };
  }, [onDone]);

  return (
    // Decorativo: el mismo lema es el título del Hero, así que el lector de pantalla no lo repite
    <div ref={rootRef} className="loader" aria-hidden="true">
      <svg className="loader-stain" width="0" height="0" focusable="false">
        <defs>
          <clipPath id={STAIN_ID} clipPathUnits="userSpaceOnUse">
            <path ref={pathRef} fillRule="evenodd" clipRule="evenodd" d="M0 0" />
            {Array.from({ length: STAIN_DROPS }, (_, i) => (
              <circle
                key={i}
                ref={(node) => {
                  dropRefs.current[i] = node;
                }}
                cx="0"
                cy="0"
                r="0"
              />
            ))}
          </clipPath>
        </defs>
      </svg>
      <div ref={inkRef} className="loader-ink">
        <span>{firstLine},</span>
        <b>{secondLine}</b>
      </div>
    </div>
  );
};

export default Loader;
