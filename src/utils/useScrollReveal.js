import { useEffect } from "react";

// Desplazamiento inicial de los bloques que entran (design system v1.0, animación 3)
const REVEAL_OFFSET_Y = 24;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const useScrollReveal = (active = true) => {
  useEffect(() => {
    if (!active) {
      const els = document.querySelectorAll("[data-reveal]");
      els.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    // Con movimiento reducido todo está visible desde el inicio: index.css fuerza
    // opacity 1 y transform none en [data-reveal], así que no hay nada que observar.
    if (prefersReducedMotion()) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const observeElements = () => {
      const els = document.querySelectorAll("[data-reveal]:not(.revealed):not([data-observing])");
      els.forEach((el) => {
        el.setAttribute("data-observing", "true");
        const delay = el.getAttribute("data-delay") || "0";
        const type = el.getAttribute("data-reveal");
        
        el.style.transitionDelay = `${delay}ms`;
        
        const rect = el.getBoundingClientRect();
        const isVisible = rect.top > 0 && rect.top < window.innerHeight * 0.9;
        
        if (isVisible) {
          el.classList.add("revealed");
        } else {
          if (type === "left") {
            el.style.transform = "translateX(-30px)";
          } else if (type === "right") {
            el.style.transform = "translateX(30px)";
          } else if (type === "scale") {
            el.style.transform = "scale(.94)";
          } else {
            el.style.transform = `translateY(${REVEAL_OFFSET_Y}px)`;
          }
          observer.observe(el);
        }
      });
    };

    observeElements();

    const mutationObserver = new MutationObserver(() => {
      observeElements();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [active]);
};
