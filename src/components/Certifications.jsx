import React, { useEffect, useRef, useState } from "react";
import data from "../db/data.js";
import "./Certifications.css";

const Certifications = () => {
  const { certifications } = data;
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);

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

  const current = selected !== null ? certifications[selected] : null;

  return (
    <section id="certificaciones" className="cert-section" aria-labelledby="cert-title">
      <div className="cert-container">
        <p className="cert-label" data-reveal="up">08 — Certificaciones</p>
        <h2 id="cert-title" className="cert-title" data-reveal="up" data-delay="80">
          Modo<br />aprendizaje on.
        </h2>

        {/* Versión estática: grilla. Las cartas repartidas con el scroll van en la fase de animaciones */}
        <ul className="cert-grid">
          {certifications.map((cert, index) => (
            <li key={cert.id} data-reveal="up" data-delay={(index % 4) * 80}>
              <button type="button" className="cert-card" onClick={() => setSelected(index)}>
                <img
                  className="cert-card-img"
                  src={cert.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                />
                <span className="cert-card-title">
                  <span className="cert-sr">Ver certificado: </span>
                  {cert.title}
                </span>
                <span className="cert-card-meta">{cert.institution} · {cert.year}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className="cert-modal"
        aria-label={current ? `Certificado: ${current.title}, ${current.institution}, ${current.year}` : "Certificado"}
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
