import React from "react";
import { Link } from "react-router-dom";

// Un carácter por caja, con el índice en --k para escalonar la animación.
// Los espacios llevan la clase me-sp (ancho fijo) porque una caja inline-block vacía colapsa.
const Letters = ({ text }) =>
  Array.from(text).map((char, k) => (
    <span
      key={k}
      className={char === " " ? "me-fc me-sp" : "me-fc"}
      style={{ "--k": k }}
    >
      {char === " " ? "" : char}
    </span>
  ));

/**
 * Link principal de /me: al pasar el mouse o enfocar, las letras suben y las reemplaza
 * una copia en --cta con contorno --ink (adaptado de «reveal-links», sin framer-motion).
 *
 * El texto animado es decorativo (aria-hidden): el nombre accesible sale de aria-label.
 */
const MeLink = ({ index, number, title, description, url }) => {
  const isInternal = url.startsWith("/");
  const label = [
    description ? `${title}: ${description}` : title,
    isInternal ? "" : ", se abre en una pestaña nueva",
  ].join("");

  const body = (
    <>
      <span className="me-link-n" aria-hidden="true">{number}</span>
      <span className="me-link-b">
        <span className="me-fw" aria-hidden="true">
          <span className="me-fin">
            <span className="me-fr">
              <span className="me-fa"><Letters text={title} /></span>
              <span className="me-fz"><Letters text={title} /></span>
            </span>
          </span>
        </span>
      </span>
    </>
  );

  const common = { className: "me-link", style: { "--i": index }, "aria-label": label };

  return isInternal ? (
    <Link to={url} {...common}>{body}</Link>
  ) : (
    <a href={url} target="_blank" rel="noopener noreferrer" {...common}>{body}</a>
  );
};

export default MeLink;
