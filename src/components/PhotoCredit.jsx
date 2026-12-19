import React, { useEffect, useId, useRef, useState } from "react";
import "./PhotoCredit.css";

const OPEN_DELAY = 250;
const CLOSE_DELAY = 300;

/**
 * Crédito de la foto del Hero: un globo con el usuario de quien sacó la foto y el link a su perfil.
 * La foto funciona como botón invisible encima del retrato.
 * - Mouse: abre al pasar (250 ms) y cierra al salir (300 ms), así se puede llegar al link.
 * - Toque y teclado: un toque o Enter alterna el globo.
 * - Escape o tocar afuera lo cierran.
 */
const PhotoCredit = ({ credit }) => {
  const bubbleId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const timerRef = useRef(0);
  const pointerTypeRef = useRef("");

  const schedule = (next, ms) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(next), ms);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKeyDown = (event) => {
      if (event.key !== "Escape") {
        return;
      }
      const focusInside = rootRef.current?.contains(document.activeElement);
      setOpen(false);
      if (focusInside) {
        buttonRef.current?.focus();
      }
    };
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Solo el mouse abre y cierra por hover; el toque usa el clic
  const onPointerEnter = (event) => {
    if (event.pointerType === "mouse") {
      schedule(true, OPEN_DELAY);
    }
  };
  const onPointerLeave = (event) => {
    if (event.pointerType === "mouse") {
      schedule(false, CLOSE_DELAY);
    }
  };

  const onClick = () => {
    window.clearTimeout(timerRef.current);
    // Con mouse el globo ya se abrió por hover: el clic lo deja abierto en vez de cerrarlo
    if (pointerTypeRef.current === "mouse") {
      setOpen(true);
    } else {
      setOpen((current) => !current);
    }
    pointerTypeRef.current = "";
  };

  return (
    <div className="credit" ref={rootRef} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      <button
        ref={buttonRef}
        type="button"
        className="credit-btn"
        aria-expanded={open}
        aria-controls={bubbleId}
        aria-label="Ver quién sacó la foto"
        onPointerDown={(event) => {
          pointerTypeRef.current = event.pointerType;
        }}
        onClick={onClick}
      />
      <p id={bubbleId} className={`credit-bubble${open ? " is-open" : ""}`}>
        {credit.before}{" "}
        <a className="credit-link" href={credit.url} target="_blank" rel="noopener noreferrer">
          {credit.handle}
          <span className="credit-sr"> (se abre en una pestaña nueva)</span>
        </a>{" "}
        <span className="credit-after">{credit.after}</span>
      </p>
    </div>
  );
};

export default PhotoCredit;
