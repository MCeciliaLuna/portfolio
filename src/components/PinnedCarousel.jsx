import React, { useCallback, useEffect, useRef, useState } from "react";
import "./PinnedCarousel.css";

// Cuántas veces avanza el scroll las tarjetas y en qué fracción del recorrido ocurre cada paso
// (design system v1.0, animación 6: 23 %, 51 % y 80 % del recorrido; sin probar con scroll real).
const THRESHOLDS = { 1: [0.5], 2: [0.34, 0.68], 3: [0.23, 0.51, 0.8] };
const MAX_STEPS = 3;
const JUMP = 3; // «Ver más» salta de a tres

const pad = (n) => String(n).padStart(2, "0");

// Posición de cada tarjeta respecto de la actual: centro, derecha, izquierda o escondida
const positionOf = (index, current, total) => {
  const rel = (index - current + total) % total;
  if (rel === 0) {return "c";}
  if (rel === 1) {return "r";}
  if (rel === total - 1) {return "l";}
  if (rel === 2) {return "hr";}
  if (rel === total - 2) {return "hl";}
  return "h";
};

/**
 * Sección fija con tarjetas escalonadas (Referencias y Proyectos).
 * La sección queda fija (position: sticky) y el scroll pasa las tarjetas; después la página sigue.
 * Debajo, una fila de números lleva directo a cada tarjeta, sin botones con flecha.
 *
 * Solo la tarjeta central es alcanzable: las otras van con aria-hidden y renderCard recibe
 * isCenter para sacar sus links del orden de Tab (tabIndex -1).
 */
const PinnedCarousel = ({
  id,
  variant,
  label,
  titleLines,
  ariaLabel,
  itemName,
  items,
  getKey,
  renderCard,
  more,
}) => {
  const total = items.length;
  const maxSteps = Math.min(MAX_STEPS, total - 1);
  const sectionRef = useRef(null);
  const [step, setStep] = useState(0); // avance dado por el scroll
  const [manual, setManual] = useState(0); // desplazamiento elegido con los números
  const [entered, setEntered] = useState(false);

  const current = (manual + step) % total;

  // Paso según cuánto de la sección fija ya se recorrió
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || maxSteps < 1) {
      return undefined;
    }
    const thresholds = THRESHOLDS[maxSteps];
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) {
        return;
      }
      const progress = Math.min(Math.max(-rect.top / travel, 0), 1);
      const next = thresholds.filter((t) => progress >= t).length;
      setStep((prev) => (prev === next ? prev : next));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const frame = requestAnimationFrame(onScroll); // por si la página se carga a mitad de la sección
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [maxSteps]);

  // Las tarjetas entran una sola vez, cuando la sección fija llega a la pantalla
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Elegir una tarjeta: se compensa el paso del scroll para quedar exactamente en ella
  const select = useCallback(
    (index) => setManual((index - step + total) % total),
    [step, total]
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`pc-section pc-${variant}`}
      aria-labelledby={`${id}-title`}
      style={maxSteps < 1 ? { "--pc-travel": "0px" } : undefined}
    >
      <div className="pc-pin">
        <div className="pc-inner">
          <div className="pc-head">
            <p className="pc-label" data-reveal="up">{label}</p>
            <h2 id={`${id}-title`} className="pc-title" data-reveal="up" data-delay="80">
              {titleLines.map((line, i) => (
                <React.Fragment key={line}>
                  {i > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </h2>
          </div>

          <div
            className={`pc-stage${entered ? " pc-in" : ""}`}
            role="group"
            aria-roledescription="carrusel"
            aria-label={ariaLabel}
          >
            {items.map((item, index) => {
              const position = positionOf(index, current, total);
              const isCenter = position === "c";
              return (
                // Clic en una tarjeta lateral: pasa al centro (el teclado usa los números)
                <div
                  key={getKey(item, index)}
                  className={`pc-card pc-${position}`}
                  aria-hidden={isCenter ? undefined : "true"}
                  onClick={isCenter ? undefined : () => select(index)}
                >
                  {renderCard(item, { isCenter })}
                </div>
              );
            })}
          </div>

          <div className="pc-ctrl" data-reveal="up">
            <div className="pc-nums" role="group" aria-label={`Elegir ${itemName.toLowerCase()}`}>
              {items.map((item, index) => (
                <button
                  key={getKey(item, index)}
                  type="button"
                  className="pc-num"
                  aria-current={index === current ? "true" : undefined}
                  aria-label={`${itemName} ${index + 1}`}
                  onClick={() => select(index)}
                >
                  {pad(index + 1)}
                </button>
              ))}
            </div>
            <p className="pc-sr" role="status" aria-live="polite" aria-atomic="true">
              {`${itemName} ${pad(current + 1)} de ${pad(total)}`}
            </p>
            {more({ jump: () => setManual((m) => (m + JUMP) % total) })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PinnedCarousel;
