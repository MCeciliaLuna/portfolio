import { useEffect, useRef } from "react";

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Llama a `onFrame({ vh, reduced })` como mucho una vez por cuadro mientras se hace scroll o se
 * cambia el tamaño de la ventana, y una vez al montar. Para efectos ligados al scroll que tocan
 * el DOM directo (parallax, trazos que se dibujan, palabras que se "leen") sin pasar por el estado.
 */
export const useScrollFrame = (onFrame) => {
  const callbackRef = useRef(onFrame);

  useEffect(() => {
    callbackRef.current = onFrame;
  });

  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      callbackRef.current({ vh: window.innerHeight, reduced: prefersReducedMotion() });
    };
    const schedule = () => {
      if (!raf) {
        raf = requestAnimationFrame(run);
      }
    };
    run();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.fonts?.ready?.then(schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, []);
};

export const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * Progreso (0 a 1) de un párrafo que se "lee" con el scroll: empieza cuando su borde superior entra
 * al 90 % de la pantalla y termina cuando su borde inferior llega al 70 %, así se completa con el
 * párrafo a la vista (Presentación).
 */
export const wordsProgress = (top, height, vh) => clamp01((vh * 0.9 - top) / (vh * 0.2 + height));

/** Parallax del wireframe (data-par): desplaza `el` según la distancia entre el centro de su padre y el de la pantalla. */
export const applyParallax = (el, factor, vh, reduced) => {
  if (!el?.parentElement) {
    return;
  }
  const rect = el.parentElement.getBoundingClientRect();
  const offset = reduced ? 0 : (rect.top + rect.height / 2 - vh / 2) * factor;
  el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
};
