import React, { useEffect, useState } from "react";
import data from "../db/data.js";

import SplitHeading from "./SplitHeading";
import { shouldPlayLoader } from "../utils/loaderState";
import "./Hero.css";

const scrollToSection = (event, id) => {
  event.preventDefault();
  const element = document.getElementById(id);
  if (element) {
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
};

// Composición del wireframe v1.0: bajada y botones a la izquierda, retrato sobre un círculo en el
// centro y el lema a la derecha. Con loader, todo entra cuando el loader libera la pantalla (2,4 s).
const Hero = () => {
  const { hero } = data;
  const [withLoader] = useState(shouldPlayLoader);
  const [entered, setEntered] = useState(false);

  // Un cuadro después de montar, para que la transición de entrada arranque desde el estado inicial
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="inicio"
      className={`hero${entered ? " hero-in" : ""}${withLoader ? " hero-after-loader" : ""}`}
      aria-labelledby="hero-title"
    >
      <div className="hero-inner">
        <SplitHeading
          as="h1"
          id="hero-title"
          className="hero-title"
          lines={hero.titleLines}
          delay={withLoader ? 2400 : 0}
        />

        <div className="hero-art" aria-hidden="true">
          <div className="hero-circle" />
          {/* Mobile usa el recorte cuadrado del wireframe (sin piernas, se lee mejor en 390 px) */}
          <picture style={{ display: "contents" }}>
            <source media="(max-width: 767px)" srcSet="/images/perfil-recorte.webp" width={1194} height={1194} />
            <img
              className="hero-img"
              src="/images/perfil-hero.webp"
              width={640}
              height={960}
              alt=""
              decoding="async"
              fetchpriority="high"
            />
          </picture>
        </div>

        <div className="hero-side">
          <p className="hero-p">{hero.subtitle}</p>
          <div className="hero-cta">
            <a href="#contacto" className="hero-btn" data-guide="" onClick={(event) => scrollToSection(event, "contacto")}>
              <span>{hero.primaryCta}</span>
            </a>
            <a href="#proyectos" className="hero-lk" onClick={(event) => scrollToSection(event, "proyectos")}>
              {hero.secondaryCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
