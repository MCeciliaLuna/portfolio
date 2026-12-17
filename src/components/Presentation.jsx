import React, { useEffect, useRef, useState } from "react";
import data from "../db/data.js";
import SplitHeading from "./SplitHeading";
import { applyParallax, clamp01, useScrollFrame } from "../utils/useScrollFrame";
import "./Presentation.css";

// Wireframe v1.0: titular con la última línea marcada, texto que se "lee" palabra por palabra con
// el scroll, dibujo sobre un círculo grande abajo a la derecha y el eco «Yo» de fondo.
const Presentation = () => {
  const { presentation } = data;
  const words = presentation.text.split(" ");
  const echoRef = useRef(null);
  const artRef = useRef(null);
  const wordsRef = useRef(null);
  const [artIn, setArtIn] = useState(false);

  // El dibujo y su círculo entran una vez, al aparecer
  useEffect(() => {
    const node = artRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArtIn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useScrollFrame(({ vh, reduced }) => {
    applyParallax(echoRef.current, -0.1, vh, reduced);

    // Cada palabra pasa de 16 % a 100 % de opacidad a medida que el párrafo sube por la pantalla
    const box = wordsRef.current;
    if (!box) {
      return;
    }
    const spans = box.querySelectorAll(".pres-w");
    const rect = box.getBoundingClientRect();
    const progress = clamp01((vh * 0.8 - rect.top) / (vh * 0.55 + rect.height * 0.5));
    const n = spans.length;
    spans.forEach((span, i) => {
      const opacity = reduced ? 1 : 0.16 + (0.84 * Math.min(8, Math.max(0, progress * (n + 8) - i))) / 8;
      span.style.opacity = opacity.toFixed(2);
    });
  });

  // Sin IntersectionObserver (entornos viejos) el dibujo queda visible
  const showArt = artIn || typeof IntersectionObserver === "undefined";

  return (
    <section id="presentacion" className="pres-section" aria-labelledby="pres-title">
      <div ref={echoRef} className="pres-echo" aria-hidden="true">Yo</div>

      <div className="pres-container">
        <p className="pres-label" data-reveal="up">04 — Presentación</p>
        <SplitHeading
          as="h2"
          id="pres-title"
          className="pres-title"
          lines={presentation.titleLines}
          highlightLine={presentation.titleLines.length - 1}
        />
        <p ref={wordsRef} className="pres-text">
          <span className="pres-sr">{presentation.text}</span>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <span key={i} className="pres-w">{word}</span>
            ))}
          </span>
        </p>
        {presentation.cvUrl && (
          <div data-reveal="up" className="pres-cv-wrap">
            <a className="pres-cv" href={presentation.cvUrl} target="_blank" rel="noopener noreferrer">
              {presentation.cvLabel}
              <span className="pres-sr"> (se abre en una pestaña nueva)</span>
            </a>
          </div>
        )}
      </div>

      <div className="pres-art-box">
        <div ref={artRef} className={`pres-art${showArt ? " pres-art-in" : ""}`} aria-hidden="true">
          <div className="pres-art-ci" />
          <img className="pres-art-img" src="/images/dibujo-sobre-mi.webp" width={1000} height={1269} alt="" decoding="async" loading="lazy" />
        </div>
      </div>
    </section>
  );
};

export default Presentation;
