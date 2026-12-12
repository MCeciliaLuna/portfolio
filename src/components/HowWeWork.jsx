import React, { useRef } from "react";
import data from "../db/data.js";
import { clamp01, useScrollFrame } from "../utils/useScrollFrame";
import "./HowWeWork.css";

const pad = (n) => String(n).padStart(2, "0");

// Recorrido punteado del wireframe (lienzo de 1000 × 1240) que une las cinco tarjetas en zigzag
const PATH =
  "M280 165C520 165 480 285 720 285C900 285 520 480 280 625C280 700 560 765 760 765C960 765 520 960 280 1065";
// Colores de cada tarjeta, en orden
const PANELS = ["how-pa", "how-pb", "how-pc", "how-pa", "how-pb"];

const Pin = () => (
  <svg className="how-pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />
  </svg>
);

const HowWeWork = () => {
  const { howWeWork } = data;
  const wrapRef = useRef(null);
  const maskRef = useRef(null);

  // La línea punteada se dibuja a medida que el recorrido sube por la pantalla
  useScrollFrame(({ vh, reduced }) => {
    const wrap = wrapRef.current;
    const mask = maskRef.current;
    if (!wrap || !mask) {
      return;
    }
    const rect = wrap.getBoundingClientRect();
    const progress = reduced ? 1 : clamp01((vh * 0.75 - rect.top) / (rect.height * 0.8));
    mask.style.strokeDashoffset = (1 - progress).toFixed(3);
  });

  return (
    <section id="como-trabajo" className="how-section" aria-labelledby="how-title">
      {/* Fondo de hoja rayada */}
      <svg className="how-rule" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="how-pt" width="16" height="32" patternUnits="userSpaceOnUse">
            <line x1="0" y1="31" x2="16" y2="31" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#how-pt)" />
      </svg>

      <div className="how-top">
        <p className="how-label" data-reveal="up">05 — Cómo trabajo</p>
        <h2 id="how-title" className="how-title" data-reveal="up" data-delay="80">
          {howWeWork.titleLines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h2>
        <p className="how-intro" data-reveal="up" data-delay="160">{howWeWork.intro}</p>
      </div>

      <div ref={wrapRef} className="how-w">
        <svg className="how-svg" viewBox="0 0 1000 1240" aria-hidden="true" focusable="false">
          <defs>
            <mask id="how-mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1240">
              <path
                ref={maskRef}
                className="how-m"
                pathLength="1"
                d={PATH}
                fill="none"
                stroke="white"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </mask>
          </defs>
          <path className="how-dash" d={PATH} mask="url(#how-mk)" fill="none" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />
        </svg>

        <ol className="how-l">
          {howWeWork.steps.map((step, index) => (
            <li
              key={step.title}
              className={`how-c how-p${index + 1} ${index % 2 ? "how-rb" : "how-ra"}`}
              data-reveal="up"
              data-delay="80"
            >
              <div className="how-t">
                <div className="how-card">
                  <Pin />
                  <div className={`how-panel ${PANELS[index % PANELS.length]}`}>
                    <span className="how-n" aria-hidden="true">{pad(index + 1)}</span>
                    <h3 className="how-h">{step.title}</h3>
                    <p className="how-d">{step.description}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowWeWork;
