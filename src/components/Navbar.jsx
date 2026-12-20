import { useCallback, useEffect, useRef, useState } from "react";
import data from "../db/data.js";
import { usePublishedReferences } from "../utils/usePublishedReferences";
import "./Navbar.css";

// Orden y numeración del menú del wireframe v1.0. "Referencias" sólo aparece si la API devolvió referencias.
const NAV_LINKS = [
  { id: "inicio", label: "Inicio" },
  { id: "empresas", label: "Empresas" },
  { id: "referencias", label: "Referencias" },
  { id: "presentacion", label: "Presentación" },
  { id: "como-trabajo", label: "Cómo trabajo" },
  { id: "proyectos", label: "Proyectos" },
  { id: "stack", label: "Stack" },
  { id: "certificaciones", label: "Certificaciones" },
  { id: "entrevista", label: "Entrevista" },
  { id: "contacto", label: "Contacto" },
];

// Sobre el fondo oscuro de Entrevista los controles invierten sus colores (wireframe: data-cb2/cf2/fg2)
const DARK_FROM = 0.72;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (!element) {
    return;
  }
  element.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  // El foco acompaña al salto, para teclado y lector de pantalla
  if (!element.hasAttribute("tabindex")) {
    element.setAttribute("tabindex", "-1");
  }
  element.focus({ preventScroll: true });
};

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {d.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);

const ICON_MENU = ["M4 7h16M4 12h16M4 17h16"];
const ICON_CLOSE = ["M6 6l12 12M18 6L6 18"];
const ICON_MAIL = ["M4 6h16v12H4z", "M4 7l8 6 8-6"];
const ICON_UP = ["M6 15l6-6 6 6"];

// Color de la superficie que hay debajo del nombre: la primera capa opaca a lo ancho de la pantalla
// (fondo de sección o panel de Entrevista), salteando tarjetas y otros bloques angostos.
const surfaceUnder = (el) => {
  if (!el || typeof document.elementsFromPoint !== "function") {
    return null;
  }
  const r = el.getBoundingClientRect();
  const minWidth = window.innerWidth * 0.95;
  for (const node of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) {
    if (node.closest(".nav") || node.getBoundingClientRect().width < minWidth) {
      continue;
    }
    const rgba = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
    if (rgba && (rgba[3] === undefined || Number(rgba[3]) >= 0.5)) {
      return rgba.slice(0, 3).map(Number);
    }
  }
  return null;
};

// Luminancia relativa (WCAG) para decidir si la letra va clara u oscura
const luminance = ([r, g, b]) => {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const [pastHero, setPastHero] = useState(false);
  const [showToTop, setShowToTop] = useState(false);
  const [dark, setDark] = useState(false);
  const openerRef = useRef(null);
  const brandRef = useRef(null);
  const closeRef = useRef(null);
  const { references } = usePublishedReferences();
  const hasReferences = references.length > 0;
  const links = NAV_LINKS.filter((link) => link.id !== "referencias" || hasReferences);

  // Sección activa: la que cruza la franja de lectura. Casi todas las secciones son React.lazy y
  // Referencias espera al fetch, así que se vuelven a buscar cada vez que cambia el DOM.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -60% 0px", threshold: 0 }
    );
    const observed = new Set();
    const observeSections = () => {
      NAV_LINKS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };
    observeSections();
    const mutationObserver = new MutationObserver(observeSections);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  // Estados ligados al scroll: dock expandido, botón volver arriba y colores sobre Entrevista
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const hero = document.getElementById("inicio");
      // Arriba de todo nunca cuenta como pasado (también cubre un Hero que todavía no tiene alto)
      setPastHero(y > 0 && y > (hero ? hero.offsetHeight : vh) - 160);
      setShowToTop(y > vh * 0.6);
      const interview = document.getElementById("entrevista");
      if (interview) {
        const rect = interview.getBoundingClientRect();
        const progress = -rect.top / Math.max(1, interview.offsetHeight - vh);
        setDark(rect.top <= vh * 0.5 && rect.bottom > vh * 0.5 && progress > DARK_FROM);
      } else {
        setDark(false);
      }
      const brand = brandRef.current;
      const surface = surfaceUnder(brand);
      if (brand && surface) {
        brand.style.setProperty("--nav-bb", `rgb(${surface.join(",")})`);
        brand.classList.toggle("nav-brand-on-dark", luminance(surface) < 0.2);
      }
    };
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(measure);
      }
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    // El foco vuelve al botón que abrió el menú
    setTimeout(() => openerRef.current?.focus(), 80);
  }, []);

  // Menú abierto: el resto de la página queda inerte y sin scroll; Escape cierra
  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }
    closeRef.current?.focus();
    const outside = [document.getElementById("main-content"), ...document.querySelectorAll("[data-nav-outside]")];
    outside.forEach((el) => el?.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      outside.forEach((el) => el?.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const go = (id) => (event) => {
    event.preventDefault();
    setMenuOpen(false);
    // Se espera a que el menú se desmonte y el body recupere el scroll
    setTimeout(() => scrollToSection(id), 0);
  };

  const barOn = pastHero && activeSection !== "contacto";

  return (
    <header className={`nav${dark ? " nav-dark" : ""}${barOn ? " nav-bar-on" : ""}`}>
      <a ref={brandRef} className="nav-brand" href="#inicio" onClick={go("inicio")} aria-label="Ir al inicio" data-nav-outside="">
        {data.contact.legalName}
      </a>

      <div className="nav-bar" data-nav-outside="">
        <button
          ref={openerRef}
          type="button"
          className="nav-circ nav-open"
          aria-label="Abrir menú de navegación"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Icon d={ICON_MENU} />
        </button>

        <div className="nav-dock">
          <a className="nav-circ nav-dk-m" href={`mailto:${data.profile.email}`} aria-label="Escribime" tabIndex={barOn ? -1 : 0}>
            <Icon d={ICON_MAIL} />
          </a>
          <a className="nav-dk-c" href="#contacto" onClick={go("contacto")} tabIndex={barOn ? 0 : -1} aria-hidden={!barOn}>
            <span>Charlemos</span>
          </a>
        </div>
      </div>

      <button
        type="button"
        className={`nav-circ nav-totop${showToTop ? " nav-on" : ""}`}
        aria-label="Volver arriba"
        tabIndex={showToTop ? 0 : -1}
        onClick={go("inicio")}
        data-nav-outside=""
      >
        <Icon d={ICON_UP} />
      </button>

      {menuOpen && (
        <div className="nav-menu" role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <button ref={closeRef} type="button" className="nav-circ nav-close" aria-label="Cerrar menú" onClick={closeMenu}>
            <Icon d={ICON_CLOSE} />
          </button>
          <nav aria-label="Secciones">
            {links.map((link) => (
              <a
                key={link.id}
                className="nav-mi"
                href={`#${link.id}`}
                aria-current={activeSection === link.id ? "true" : undefined}
                onClick={go(link.id)}
              >
                <small>{String(NAV_LINKS.indexOf(link) + 1).padStart(2, "0")}</small>
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
