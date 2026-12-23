import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import data from "../db/data.js";
import { dealConfigFor, dealFrame, dealProgress, dealTiming, layoutDeal } from "../utils/dealLayout";
import "./Certifications.css";

const pad = (n) => String(n).padStart(2, "0");

// Cada carta se arma con 8 tiras (4 a cada lado del centro) que giran en Y para curvarla como una hoja.
// k va de 0 (la que toca el centro) a 3 (la del borde).
const STRIPS = 4;

const Face = ({ cert, index, withImage }) => (
  <div className={withImage ? "cert-fc" : "cert-fc cert-ff"}>
    <div className="cert-cc">
      {withImage && (
        <>
          <img className="cert-cim" src={cert.imageUrl} alt="" decoding="async" />
          <div className="cert-cov" />
        </>
      )}
      <div className="cert-cx">
        <span className="cert-cn">{pad(index + 1)}</span>
        <div className="cert-cb">
          <span className="cert-ctt">{cert.title}</span>
          <span className="cert-cin">{cert.institution} · {cert.year}</span>
        </div>
      </div>
    </div>
  </div>
);

const Layers = ({ cert, index }) => (
  <>
    <Face cert={cert} index={index} withImage />
    <Face cert={cert} index={index} withImage={false} />
    <span className="cert-s1" />
    <span className="cert-s2" />
    <span className="cert-s3" />
  </>
);

// Tira k del lado derecho ("r") o izquierdo ("l"); las siguientes van anidadas dentro de ella
const Strip = ({ cert, index, side, k }) => {
  const first = k === 0;
  const right = side === "r";
  const edge = 12.5 * k;
  const style = {
    width: first ? "12.500%" : "100%",
    transformOrigin: right ? "0 50%" : "100% 50%",
    transform: right
      ? `rotateY(calc(var(--r) * ${first ? 0.5 : 1}deg))`
      : `rotateY(calc(var(--l) * ${first ? -0.5 : -1}deg))`,
    [right ? "left" : "right"]: first ? "50%" : "100%",
  };
  const near = `calc(${(50 + edge).toFixed(3)}% - 1px)`;
  const far = `calc(${(37.5 - edge).toFixed(3)}% - 1px)`;
  const contentStyle = {
    left: `${right ? -(400 + 100 * k) : -(300 - 100 * k)}.000%`,
    width: "800%",
    clipPath: right ? `inset(0 ${far} 0 ${near})` : `inset(0 ${near} 0 ${far})`,
  };

  return (
    <div className="cert-sp" style={style}>
      <div className="cert-sc" style={contentStyle}>
        <Layers cert={cert} index={index} />
      </div>
      {k < STRIPS - 1 && (
        <div className="cert-sn">
          <Strip cert={cert} index={index} side={side} k={k + 1} />
        </div>
      )}
    </div>
  );
};

const Certifications = () => {
  const { certifications, certificationSkills } = data;
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);
  const sectionRef = useRef(null);
  const paneRef = useRef(null);

  // <dialog> nativo: da el foco al abrir, lo devuelve al botón al cerrar,
  // atrapa Tab dentro del panel y cierra con Esc.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (selected !== null && !dialog.open) {
      dialog.showModal();
    } else if (selected === null && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  // Reparto de cartas ligado al scroll: se actualiza el DOM directo (60 cuadros por segundo no
  // pasan por el estado de React) y el progreso se suaviza para que no salte.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const pane = paneRef.current;
    if (!section || !pane) {
      return undefined;
    }
    const cards = [...pane.querySelectorAll("[data-card]")];
    const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const anim = { P: -1, raf: 0, then: 0 };

    const frame = (now) => {
      anim.raf = 0;
      const W = pane.offsetWidth;
      const H = pane.offsetHeight;
      if (!W || !H || !cards.length) {
        return;
      }
      const reduced = !!media?.matches;
      const cfg = dealConfigFor(W);
      const layout = layoutDeal(W, H, cards.length, cfg, reduced);
      const sectionHeight = `${layout.sectionHeight}px`;
      if (section.style.height !== sectionHeight) {
        section.style.height = sectionHeight;
      }
      pane.style.perspective = `${layout.perspective.toFixed(0)}px`;

      // Progreso del scroll dentro de la sección, suavizado
      // (en teléfono arranca antes de que la sección quede fija: cfg.lead)
      const target = dealProgress(section.getBoundingClientRect().top, section.offsetHeight, H, cfg.lead);
      const dt = Math.min(0.05, (now - anim.then) / 1000);
      anim.then = now;
      anim.P = anim.P < 0 || reduced ? target : anim.P + (target - anim.P) * (1 - Math.exp(-dt * 7));

      // --p: progreso del reparto; --title-out: cuándo aterriza la primera carta.
      // En teléfono el título se apaga justo antes de ese momento, porque la carta queda encima.
      pane.style.setProperty("--p", anim.P.toFixed(4));
      pane.style.setProperty("--title-out", dealTiming(cards.length, cfg).firstLanding.toFixed(4));

      const result = dealFrame({ layout, W, H, P: anim.P, reduced, cfg });
      cards.forEach((el, i) => {
        const card = result.cards[i];
        el.style.width = `${layout.w.toFixed(1)}px`;
        el.style.height = `${layout.h.toFixed(1)}px`;
        el.style.margin = `${(-layout.h / 2).toFixed(1)}px 0 0 ${(-layout.w / 2).toFixed(1)}px`;
        el.style.transform = card.transform;
        el.style.visibility = card.visible ? "visible" : "hidden";
        // Curvada mientras vuela; plana al aterrizar (evita costuras entre tiras)
        el.children[0].style.visibility = card.flat ? "hidden" : "";
        el.children[1].style.visibility = card.flat ? "" : "hidden";
        Object.entries(card.vars).forEach(([name, value]) => el.style.setProperty(name, value));
      });

      if (Math.abs(target - anim.P) > 1e-4) {
        anim.raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => {
      if (anim.raf) {
        return;
      }
      anim.then = performance.now();
      anim.raf = requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    frame(performance.now()); // primera medición sin esperar un cuadro, así la sección ya tiene su alto
    kick();
    document.fonts?.ready?.then(kick);

    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(anim.raf);
    };
  }, [certifications.length]);

  const current = selected !== null ? certifications[selected] : null;

  return (
    <section ref={sectionRef} id="certificaciones" className="cert-section" aria-labelledby="cert-title">
      <div ref={paneRef} className="cert-pane">
        <div className="cert-head">
          <div>
            <p className="cert-label" data-reveal="up">08 — Certificaciones</p>
            <h2 id="cert-title" className="cert-title" data-reveal="up" data-delay="80">
              Modo<br />aprendizaje on.
            </h2>
          </div>
          <ul className="cert-skills" aria-label="Aptitudes principales" data-reveal="up" data-delay="160">
            {certificationSkills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>

        {/* Las cartas son decorativas para el lector de pantalla: abajo hay un botón por certificado */}
        <div className="cert-stage" aria-hidden="true">
          {certifications.map((cert, index) => (
            <div
              key={cert.id}
              className="cert-card"
              data-card=""
              style={{ visibility: "hidden" }}
              onClick={() => setSelected(index)}
            >
              <div className="cert-str">
                <Strip cert={cert} index={index} side="r" k={0} />
                <Strip cert={cert} index={index} side="l" k={0} />
              </div>
              <div className="cert-flat" style={{ visibility: "hidden" }}>
                <Layers cert={cert} index={index} />
              </div>
            </div>
          ))}
        </div>

        {/* Botones sólo para teclado y lector de pantalla: aparecen al recibir el foco */}
        <ul className="cert-kbl">
          {certifications.map((cert, index) => (
            <li key={cert.id}>
              <button type="button" className="cert-kb" onClick={() => setSelected(index)}>
                Ver certificado: {cert.title}, {cert.institution}, {cert.year}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className="cert-modal"
        aria-label={current ? `Certificado: ${current.title}, ${current.institution}, ${current.year}` : "Certificado"}
        aria-describedby={current ? "cert-modal-info" : undefined}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          // Un clic sobre el fondo (el propio <dialog>, no su contenido) cierra el panel
          if (e.target === e.currentTarget) {
            setSelected(null);
          }
        }}
      >
        {current && (
          <div className="cert-modal-body">
            <img
              className="cert-modal-img"
              src={current.imageUrl}
              alt={`Certificado: ${current.title}, ${current.institution}, ${current.year}`}
            />
            <div id="cert-modal-info" className="cert-modal-info">
              {current.detail && <p className="cert-modal-detail">{current.detail}</p>}
              <ul className="cert-modal-skills" aria-label="Aptitudes">
                {current.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
            <button type="button" className="cert-modal-close" onClick={() => setSelected(null)}>
              Cerrar
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default Certifications;
