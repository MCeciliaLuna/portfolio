import React, { useEffect, useRef } from "react";
import data from "../db/data.js";
import { markLoaderPlayed } from "../utils/loaderState";
import "./Loader.css";

// Tiempos del design system v1.0 (animación 1): 1,3 s creciendo, 0,9 s quieta y 1,0 s retirándose.
const GROW_MS = 1300;
const HOLD_MS = 900;
const RETREAT_MS = 1000;
const TOTAL_MS = GROW_MS + HOLD_MS + RETREAT_MS; // 3,2 s
const FAILSAFE_MS = 9000; // si la animación no corre (pestaña en segundo plano, error), se quita igual
const CANVAS_SCALE = 0.5; // se dibuja a media resolución: el filtro de abajo suaviza el borde

const clamp01 = (n) => Math.min(Math.max(n, 0), 1);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;

// Salpicón: un núcleo redondo y diez dedos con punta en bulbo, más gotas por delante del borde.
// Valores fijos (no aleatorios) para que cada carga se vea igual.
const FINGERS = [
  { a: 0.12, reach: 1.0, w: 1.0 }, { a: 0.92, reach: 0.84, w: 0.8 },
  { a: 1.5, reach: 1.12, w: 1.15 }, { a: 2.24, reach: 0.9, w: 0.9 },
  { a: 3.0, reach: 1.05, w: 1.0 }, { a: 3.52, reach: 0.8, w: 0.85 },
  { a: 4.2, reach: 1.15, w: 1.1 }, { a: 4.6, reach: 0.88, w: 0.75 },
  { a: 5.3, reach: 1.0, w: 1.0 }, { a: 5.92, reach: 0.94, w: 0.95 },
];
const DROPS = [
  { a: 0.5, d: 1.08, r: 14 }, { a: 1.2, d: 1.16, r: 9 }, { a: 2.7, d: 1.1, r: 12 },
  { a: 3.3, d: 1.18, r: 8 }, { a: 4.0, d: 1.12, r: 16 }, { a: 5.0, d: 1.2, r: 10 },
  { a: 5.7, d: 1.09, r: 13 },
];

const drawSplat = (ctx, width, height, p) => {
  const cx = width / 2;
  const cy = height / 2;
  // Radio final: cubre la diagonal completa de la pantalla
  const rMax = Math.hypot(width, height) / 2 + 40;
  const circle = (x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0), 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.clearRect(0, 0, width, height);
  if (p <= 0) {
    return;
  }

  // Núcleo: crece despacio y se completa al final para no dejar huecos en las esquinas
  const core = rMax * (0.9 * Math.pow(p, 1.8) + 0.1 * Math.max(0, (p - 0.85) / 0.15));
  circle(cx, cy, core);

  const base = Math.max(8, Math.min(width, height) * 0.035) * (0.5 + 0.5 * p);
  FINGERS.forEach((f) => {
    const tip = rMax * (0.12 + 0.88 * p) * f.reach;
    const start = core * 0.85;
    if (tip <= start) {
      return;
    }
    const r0 = base * f.w;
    const step = Math.max(4, r0 * 0.55);
    for (let d = start; d <= tip; d += step) {
      const s = (d - start) / (tip - start);
      circle(cx + Math.cos(f.a) * d, cy + Math.sin(f.a) * d, r0 * (1 - 0.35 * s));
    }
    circle(cx + Math.cos(f.a) * tip, cy + Math.sin(f.a) * tip, r0 * 1.3); // bulbo de la punta
  });

  // Gotas: aparecen por delante de los dedos y el borde las absorbe antes del final
  const dropLife = Math.sin(Math.PI * clamp01((p - 0.1) / 0.7));
  DROPS.forEach((drop) => {
    const dist = rMax * (0.12 + 0.88 * p) * drop.d;
    circle(cx + Math.cos(drop.a) * dist, cy + Math.sin(drop.a) * dist, drop.r * dropLife);
  });
};

const Loader = ({ onDone }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const textRef = useRef(null);
  const [firstLine, secondLine] = data.contact.claim.split(", ");

  useEffect(() => {
    markLoaderPlayed();
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (!ctx) {
      onDone();
      return undefined;
    }

    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#64113f";
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden"; // sin scroll mientras tapa la pantalla

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * CANVAS_SCALE);
      canvas.height = Math.round(height * CANVAS_SCALE);
      ctx.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
      ctx.fillStyle = ink;
    };
    resize();
    window.addEventListener("resize", resize);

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

    const tick = (now) => {
      const t = now - startedAt;
      // Progreso del salpicón: crece, queda quieto y se retira
      let p;
      if (t < GROW_MS) {
        p = easeOut(clamp01(t / GROW_MS));
      } else if (t < GROW_MS + HOLD_MS) {
        p = 1;
      } else {
        p = 1 - easeIn(clamp01((t - GROW_MS - HOLD_MS) / RETREAT_MS));
      }
      drawSplat(ctx, width, height, p);

      if (textRef.current) {
        // El lema aparece cuando el núcleo ya cubre el centro y se va antes de que se retire
        const fadeIn = clamp01((t - 800) / 300);
        const fadeOut = 1 - clamp01((t - (GROW_MS + HOLD_MS)) / 250);
        textRef.current.style.opacity = String(Math.min(fadeIn, fadeOut));
      }
      if (rootRef.current) {
        // Último tramo: el fondo se disuelve para dejar ver el Hero sin salto
        rootRef.current.style.opacity = String(1 - clamp01((t - (TOTAL_MS - 250)) / 250));
      }

      if (t >= TOTAL_MS) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const failsafe = setTimeout(finish, FAILSAFE_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(failsafe);
      window.removeEventListener("resize", resize);
      html.style.overflow = previousOverflow;
    };
  }, [onDone]);

  return (
    // Decorativo: el mismo lema es el título del Hero, así que el lector de pantalla no lo repite
    <div ref={rootRef} className="loader" aria-hidden="true">
      <svg className="loader-defs" width="0" height="0" focusable="false">
        <defs>
          {/* Une los círculos en una sola mancha: desenfoca y vuelve a endurecer el borde */}
          <filter id="loader-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            />
          </filter>
        </defs>
      </svg>
      <canvas ref={canvasRef} className="loader-canvas" />
      <p ref={textRef} className="loader-text">
        {firstLine},<br />
        {secondLine}
      </p>
    </div>
  );
};

export default Loader;
