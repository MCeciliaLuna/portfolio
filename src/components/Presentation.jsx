import React from "react";
import data from "../db/data.js";
import SplitHeading from "./SplitHeading";
import "./Presentation.css";

const Presentation = () => {
  const { presentation } = data;

  return (
    <section id="presentacion" className="pres-section" aria-labelledby="pres-title">
      <div className="pres-container">
        <p className="pres-label" data-reveal="up">04 — Presentación</p>
        <SplitHeading as="h2" id="pres-title" className="pres-title" lines={[presentation.title]} />
        <p className="pres-text" data-reveal="up" data-delay="160">{presentation.text}</p>
        <a
          className="pres-cv"
          href={presentation.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="up"
          data-delay="240"
        >
          {presentation.cvLabel}
          <span className="pres-sr"> (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
};

export default Presentation;
