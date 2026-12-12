import React, { useEffect, useRef, useState } from "react";
import "./SplitHeading.css";

// Reparte las letras de cada palabra con un índice continuo entre líneas (para el escalonado)
const splitLetters = (lines) => {
  let index = 0;
  return lines.map((line) =>
    line.split(" ").map((word) =>
      Array.from(word).map((char) => {
        const letter = { char, index };
        index += 1;
        return letter;
      })
    )
  );
};

/**
 * Titular que entra letra por letra (design system v1.0, animación 3): cada letra sube desde
 * su propia caja recortada, escalonada 30 ms. Se dispara al entrar en pantalla y se repite
 * al volver. Con movimiento reducido el CSS lo deja visible desde el inicio.
 * Solo para Hero, Presentación y Contacto: el resto de los titulares entra como bloque.
 *
 * Accesibilidad: el texto completo va en un span oculto visualmente y las letras llevan aria-hidden.
 */
// Óvalo dibujado a mano alrededor de una línea (wireframe: Presentación, «se sienta simple.»)
const HighlightOval = () => (
  <svg className="split-hl-oval" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path pathLength="1" d="M10,30 C20,5 180,5 190,30 C180,55 20,55 10,30 Z" />
  </svg>
);

const SplitHeading = ({ as = "h2", id, className = "", lines, delay = 0, highlightLine = -1 }) => {
  const Tag = as;
  const ref = useRef(null);
  // Sin IntersectionObserver (entornos viejos) el titular queda visible
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const letters = splitLetters(lines);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`split ${inView ? "split-in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` }}
    >
      <span className="split-sr">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {letters.map((words, lineIndex) => (
          <span className={`split-line${lineIndex === highlightLine ? " split-hl" : ""}`} key={lines[lineIndex]}>
            {words.map((word, wordIndex) => (
              <React.Fragment key={wordIndex}>
                <span className="split-word">
                  {word.map(({ char, index }) => (
                    <span className="split-char" key={index} style={{ "--k": index }}>
                      <span className="split-char-inner">{char}</span>
                    </span>
                  ))}
                </span>
                {wordIndex < words.length - 1 && " "}
              </React.Fragment>
            ))}
            {lineIndex === highlightLine && <HighlightOval />}
          </span>
        ))}
      </span>
    </Tag>
  );
};

export default SplitHeading;
