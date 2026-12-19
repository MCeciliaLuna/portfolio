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
 * Con `highlightWord`, la primera palabra que coincide (sin la puntuación final) queda rodeada por un
 * óvalo que se dibuja después de que entran las letras; la puntuación queda afuera del óvalo.
 *
 * Con `paintLine`, cada palabra de esa línea recibe una pincelada celeste por detrás que se pinta
 * de izquierda a derecha, una palabra tras otra, cuando terminan de entrar las letras (Hero).
 *
 * Accesibilidad: el texto completo va en un span oculto visualmente y las letras llevan aria-hidden.
 */
// Óvalo dibujado a mano alrededor de una palabra (wireframe: Presentación, «simple»)
const HighlightOval = () => (
  <svg className="split-hl-oval" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path pathLength="1" d="M10,30 C20,5 180,5 190,30 C180,55 20,55 10,30 Z" />
  </svg>
);

// Pincelada de bordes irregulares detrás de una palabra (wireframe: Hero, «yo me encargo.»)
const BrushStroke = () => (
  <svg className="split-brush" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M3,8 C14,4 27,7 41,5 C56,3 71,6 84,4 C90,3 95,5 98,8 C99,16 97,24 99,32 C93,36 84,34 74,36 C60,38 46,35 33,37 C21,38 11,36 2,35 C0,27 3,20 1,13 Z" />
  </svg>
);

const TRAILING_PUNCTUATION = /[.,;:!?¡¿…»"')\]]+$/;

// Ubica la primera palabra que coincide con `target` y cuántas letras suyas son la palabra (sin la puntuación final)
const findHighlight = (lines, target) => {
  if (!target) {
    return null;
  }
  for (let line = 0; line < lines.length; line += 1) {
    const words = lines[line].split(" ");
    for (let word = 0; word < words.length; word += 1) {
      const bare = words[word].replace(TRAILING_PUNCTUATION, "");
      if (bare && bare.toLocaleLowerCase("es") === target.toLocaleLowerCase("es")) {
        return { line, word, length: Array.from(bare).length };
      }
    }
  }
  return null;
};

const renderChars = (chars) =>
  chars.map(({ char, index }) => (
    <span className="split-char" key={index} style={{ "--k": index }}>
      <span className="split-char-inner">{char}</span>
    </span>
  ));

const SplitHeading = ({ as = "h2", id, className = "", lines, delay = 0, highlightWord = "", paintLine = -1 }) => {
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
  const highlight = findHighlight(lines, highlightWord);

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
          <span className="split-line" key={lines[lineIndex]}>
            {words.map((word, wordIndex) => (
              <React.Fragment key={wordIndex}>
                <span
                  className={`split-word${lineIndex === paintLine ? " split-paint" : ""}`}
                  style={lineIndex === paintLine ? { "--w": wordIndex } : undefined}
                >
                  {highlight && highlight.line === lineIndex && highlight.word === wordIndex ? (
                    <>
                      <span className="split-hl">
                        {renderChars(word.slice(0, highlight.length))}
                        <HighlightOval />
                      </span>
                      {renderChars(word.slice(highlight.length))}
                    </>
                  ) : (
                    renderChars(word)
                  )}
                  {lineIndex === paintLine && <BrushStroke />}
                </span>
                {wordIndex < words.length - 1 && " "}
              </React.Fragment>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
};

export default SplitHeading;
