import { useEffect, useRef } from "react";
import { guideGeometry } from "../utils/guideLine";
import "./GuideCursor.css";

// El botón principal de cada sección se marca con data-guide (Hero: «Charlemos sobre tu proyecto»;
// Contacto: «Enviar»). La guía apunta al de la sección que cruza la mitad de la pantalla.
const TARGET_SELECTOR = "[data-guide]";

const GuideCursor = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduced) {
      return undefined;
    }

    const pointer = { x: -1, y: -1 };
    let raf = 0;

    const draw = () => {
      raf = 0;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (pointer.x < 0) {
        return;
      }

      // Sección activa: la última cuyo borde superior ya pasó la mitad de la pantalla
      let active = null;
      document.querySelectorAll("section[id]").forEach((section) => {
        if (section.getBoundingClientRect().top <= H * 0.5) {
          active = section;
        }
      });
      const target = active?.querySelector(TARGET_SELECTOR);
      if (!target) {
        return;
      }
      const geo = guideGeometry(pointer, target.getBoundingClientRect(), H);
      const rgb = getComputedStyle(document.documentElement).getPropertyValue("--ink-rgb").trim();
      if (!geo || !rgb) {
        return;
      }

      ctx.strokeStyle = `rgba(${rgb}, ${geo.opacity.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.setLineDash([10, 5]);
      ctx.beginPath();
      ctx.moveTo(...geo.start);
      ctx.quadraticCurveTo(...geo.control, ...geo.end);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(...geo.arrow[0]);
      ctx.lineTo(...geo.arrow[1]);
      ctx.lineTo(...geo.arrow[2]);
      ctx.stroke();
    };

    const queueDraw = () => {
      if (!raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onMove = (event) => {
      // Sólo con mouse: en pantallas táctiles no hay puntero que guiar
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      queueDraw();
    };
    const onLeave = () => {
      pointer.x = -1;
      pointer.y = -1;
      queueDraw();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", queueDraw, { passive: true });
    window.addEventListener("resize", queueDraw);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", queueDraw);
      window.removeEventListener("resize", queueDraw);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className="guide-cursor" aria-hidden="true" />;
};

export default GuideCursor;
