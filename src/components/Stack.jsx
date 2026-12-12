import React, { useEffect, useRef, useState } from "react";
import data from "../db/data.js";
import { stackIcons } from "../utils/stackIcons";
import "./Stack.css";

// Una sola vuelta de 4 s al entrar; el centro rota por 4 herramientas, una cada 1,1 s, y se detiene
const CYCLE_MS = 1100;
const CYCLE_STEPS = 4;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Agrupa las herramientas conservando el orden en que aparecen
const groupTools = (tools) => {
  const groups = [];
  tools.forEach((tool) => {
    const last = groups[groups.length - 1];
    if (last && last.label === tool.group) {
      last.items.push(tool.name);
    } else {
      groups.push({ label: tool.group, items: [tool.name] });
    }
  });
  return groups;
};

// Logo de la herramienta si tiene (data "brand"); si no, el trazo genérico de "icon"
const ToolIcon = ({ tool }) => {
  const Logo = tool.brand ? stackIcons[tool.brand] : null;
  if (Logo) {
    return <Logo className="stack-logo" aria-hidden="true" focusable="false" />;
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={tool.icon} />
    </svg>
  );
};

const Stack = () => {
  const { stack } = data;
  const { tools } = stack;
  const groups = groupTools(tools);
  const orbitRef = useRef(null);
  const hoveredRef = useRef(-1);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(-1);

  const hover = (index) => {
    hoveredRef.current = index;
    setHovered(index);
  };

  // La vuelta arranca cuando la órbita entra en pantalla, una sola vez
  useEffect(() => {
    const node = orbitRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Rotación del centro: se pausa mientras se apunta a una herramienta
  useEffect(() => {
    if (!inView || prefersReducedMotion()) {
      return undefined;
    }
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (ticks > CYCLE_STEPS) {
        clearInterval(timer);
        return;
      }
      if (hoveredRef.current < 0) {
        setActive((current) => (current + 1) % tools.length);
      }
    }, CYCLE_MS);
    return () => clearInterval(timer);
  }, [inView, tools.length]);

  // En pantallas táctiles no hay "salir": un toque fuera de las herramientas suelta la selección
  useEffect(() => {
    const onPointerDown = (event) => {
      if (event.pointerType === "touch" && !event.target.closest?.(".stack-orb-i")) {
        hoveredRef.current = -1;
        setHovered(-1);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const shown = hovered >= 0 ? hovered : active;

  return (
    <section id="stack" className="stack-section" aria-labelledby="stack-title">
      <div className="stack-two">
        <div className="stack-sticky">
          <p className="stack-label" data-reveal="up">07 — Stack</p>
          <h2 id="stack-title" className="stack-title" data-reveal="up" data-delay="80">
            {stack.titleLines.map((line, i) => (
              <React.Fragment key={line}>
                {i > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </h2>
          <p className="stack-intro" data-reveal="up" data-delay="160">{stack.intro}</p>
        </div>

        <div>
          {/* La órbita es decorativa: el lector de pantalla recibe la lista de grupos de abajo */}
          {/* El reveal va en un envoltorio propio: si compartiera el elemento con stack-in, React
              reescribiría className al entrar en pantalla y borraría la clase revealed del hook */}
          <div data-reveal="up" data-delay="120">
          <div ref={orbitRef} className={`stack-orb-w${inView ? " stack-in" : ""}`}>
            <div className={`stack-orb${hovered >= 0 ? " stack-paused" : ""}`} aria-hidden="true">
              <div className="stack-orb-tr" />
              <div className="stack-orb-c">
                {tools.map((tool, index) => (
                  <div key={tool.name} className={`stack-orb-s${index === shown ? " stack-on" : ""}`}>
                    <span className="stack-orb-ci">
                      <ToolIcon tool={tool} />
                    </span>
                    <p className="stack-orb-g">{tool.group}</p>
                    <p className="stack-orb-t">{tool.name}</p>
                  </div>
                ))}
              </div>
              {tools.map((tool, index) => (
                <div
                  key={tool.name}
                  className={`stack-orb-i${index === shown ? " stack-on" : ""}`}
                  style={{ "--angle": `${((360 / tools.length) * index).toFixed(2)}deg` }}
                  onPointerEnter={() => hover(index)}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== "touch") {
                      hover(-1);
                    }
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType === "touch") {
                      hover(index);
                    }
                  }}
                >
                  <span className="stack-orb-b">
                    <ToolIcon tool={tool} />
                  </span>
                </div>
              ))}
            </div>
          </div>
          </div>

          <dl className="stack-fb">
            {groups.map((group) => (
              <div key={group.label} className="stack-group">
                <dt className="stack-group-label">{group.label}</dt>
                <dd className="stack-group-items">{group.items.join(" / ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Stack;
