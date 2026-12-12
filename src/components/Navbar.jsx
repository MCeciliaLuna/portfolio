import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { usePublishedReferences } from "../utils/usePublishedReferences";
import "./Navbar.css";

// Orden del wireframe v1.0. "Referencias" solo aparece si la API devolvió referencias.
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
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const location = useLocation();
  const navigate = useNavigate();
  const navbarRef = useRef(null);
  const { references } = usePublishedReferences();
  const hasReferences = references.length > 0;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpen && navbarRef.current && !navbarRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  // Scroll event for styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer to highlight active link
  useEffect(() => {
    if (location.pathname !== "/") {return;}

    const sections = [...NAV_LINKS.map((link) => link.id), "contacto"];
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -60% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    // Casi todas las secciones son React.lazy y Referencias espera al fetch: no
    // existen al montar el Navbar. Se vuelve a buscar cada vez que cambia el DOM
    // (mismo enfoque que useScrollReveal) y se observa cada elemento una sola vez.
    const observed = new Set();
    const observeSections = () => {
      sections.forEach((id) => {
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
  }, [location.pathname]);

  const handleLinkClick = (e, href, isRoute) => {
    e.preventDefault();
    setMenuOpen(false);

    if (isRoute) {
      navigate(href);
    } else if (location.pathname === "/") {
      const id = href.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/");
      setTimeout(() => {
        const id = href.replace("#", "");
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  };

  const isHome = location.pathname === "/";

  return (
    <nav ref={navbarRef} className={`navbar-custom ${isScrolled ? "scrolled" : ""}`}>
      <div className="navbar-brand">
      </div>

      {!isHome ? (
        <button
          className="navbar-back-button"
          onClick={() => navigate("/")}
          aria-label="Volver al inicio"
        >
          <ArrowLeftOutlined /> Volver atrás
        </button>
      ) : (
        <>
          <div className={`navbar-menu-container ${menuOpen ? "open" : ""}`}>
            {NAV_LINKS.filter((link) => link.id !== "referencias" || hasReferences).map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`navbar-link ${activeSection === link.id ? "active" : ""}`}
                onClick={(e) => handleLinkClick(e, `#${link.id}`, false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contacto"
              className="navbar-cta-button"
              onClick={(e) => handleLinkClick(e, "#contacto", false)}
            >
              Trabajemos
            </a>
            <a
              href="/CV-cecilia.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="navbar-cv-button"
              onClick={() => setMenuOpen(false)}
            >
              Mi CV
            </a>
          </div>

          <button
            className={`navbar-burger-button ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú de navegación"
            aria-expanded={menuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </>
      )}
    </nav>
  );
};

export default Navbar;
