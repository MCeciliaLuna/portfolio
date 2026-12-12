import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import data from "../db/data.js";
import { clamp } from "../utils/dealLayout";
import { STAIN_DROPS, computeStain } from "../utils/stain";
import "./Interview.css";

const STAIN_ID = "interview-stain";
// La mancha termina de cubrir la pantalla al 80 % del recorrido de la sección
const COVER_AT = 0.8;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Interview = () => {
  const { interview } = data;
  const sectionRef = useRef(null);
  const panelRef = useRef(null);
  const videoRef = useRef(null);
  const pathRef = useRef(null);
  const dropRefs = useRef([]);
  const iframeRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  // El video se carga recién al hacer clic: sin tráfico de terceros ni peso hasta que se pide
  const videoSrc = (() => {
    const url = new URL(interview.videoUrl);
    url.searchParams.set("autoplay", "1");
    return url.toString();
  })();

  useEffect(() => {
    if (playing) {
      iframeRef.current?.focus();
    }
  }, [playing]);

  // La sección queda fija y la mancha crece desde el video con el scroll, revelando el panel oscuro
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    const video = videoRef.current;
    if (!section || !panel || !video || prefersReducedMotion()) {
      return undefined;
    }
    let raf = 0;
    let lastKey = "";

    const update = () => {
      raf = 0;
      const W = panel.offsetWidth;
      const H = panel.offsetHeight;
      if (!W || !H) {
        return;
      }
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp(-section.getBoundingClientRect().top / travel);
      const q = clamp(p / COVER_AT);
      // El origen es el centro del video, medido dentro del panel
      const pr = panel.getBoundingClientRect();
      const vr = video.getBoundingClientRect();
      const ox = vr.left - pr.left + vr.width / 2;
      const oy = vr.top - pr.top + vr.height / 2;
      const key = `${q.toFixed(3)}|${W}x${H}|${Math.round(ox)},${Math.round(oy)}`;
      if (key === lastKey) {
        return;
      }
      lastKey = key;

      const { d, drops } = computeStain(W, H, ox, oy, q);
      pathRef.current?.setAttribute("d", d);
      dropRefs.current.forEach((circle, i) => {
        const drop = drops[i];
        if (circle && drop) {
          circle.setAttribute("cx", drop.cx.toFixed(1));
          circle.setAttribute("cy", drop.cy.toFixed(1));
          circle.setAttribute("r", drop.r.toFixed(1));
        }
      });
      panel.style.clipPath = `url(#${STAIN_ID})`;
    };

    const schedule = () => {
      if (!raf) {
        raf = requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    document.fonts?.ready?.then(schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} id="entrevista" className="interview-section" aria-labelledby="interview-title">
      <div className="interview-pin">
        {/* Recorte de la mancha: se llena desde useLayoutEffect y se aplica al panel con clip-path */}
        <svg className="interview-stain" width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={STAIN_ID} clipPathUnits="userSpaceOnUse">
              <path ref={pathRef} fillRule="evenodd" clipRule="evenodd" d="M0 0" />
              {Array.from({ length: STAIN_DROPS }, (_, i) => (
                <circle
                  key={i}
                  ref={(node) => {
                    dropRefs.current[i] = node;
                  }}
                  cx="0"
                  cy="0"
                  r="0"
                />
              ))}
            </clipPath>
          </defs>
        </svg>

        <div ref={panelRef} className="interview-panel">
          <div className="interview-panel-l">
            <p className="interview-label">09 — Entrevista</p>
            <h2 id="interview-title" className="interview-title">
              {interview.titleLines.map((line, i) => (
                <React.Fragment key={line}>
                  {i > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </h2>
            <p className="interview-subtitle">{interview.subtitle}</p>
          </div>

          <div ref={videoRef} className="interview-video">
            {playing ? (
              <iframe
                ref={iframeRef}
                id="interview-youtube-embed"
                src={videoSrc}
                title={interview.videoTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <>
                <button
                  type="button"
                  className="interview-play"
                  aria-label="Reproducir entrevista"
                  onClick={() => setPlaying(true)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                </button>
                <span className="interview-video-note">Video cargado al hacer clic</span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Interview;
