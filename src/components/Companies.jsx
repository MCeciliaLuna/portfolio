import React from "react";
import data from "../db/data.js";
import "./Companies.css";

// "2024-05" -> "05/2024" (DD/MM/YYYY aplica a fechas completas; acá solo mes y año)
const formatMonth = (yearMonth) => {
  const [year, month] = yearMonth.split("-");
  return `${month}/${year}`;
};

const formatPeriod = ({ startDate, endDate }) =>
  `${formatMonth(startDate)} – ${endDate ? formatMonth(endDate) : "actual"}`;

// Recorte por logo del wireframe (clase companies-lg-<archivo>): cada imagen trae márgenes
// distintos, así que se encuadra para que todas pesen parecido en la caja de 120 px
const logoKey = (src) => src.split("/").pop().replace(/\.[a-z]+$/, "");

const Companies = () => {
  return (
    <section id="empresas" className="companies-section" aria-labelledby="companies-title">
      <div className="companies-container">
        <p className="companies-label" data-reveal="up">02 — Empresas</p>
        <h2 id="companies-title" className="companies-title" data-reveal="up" data-delay="80">
          Confiaron<br />en mí.
        </h2>

        <ul className="companies-grid">
          {data.companies.map((company, index) => (
            <li
              key={company.id}
              className="companies-item"
              data-reveal="up"
              data-delay={index * 80}
            >
              <a
                className="companies-link"
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="companies-logo-box">
                  <span className={`companies-logo-crop companies-lg-${logoKey(company.logo)}`}>
                    <img
                      className="companies-logo"
                      src={company.logo}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </span>
                <span className="companies-name">
                  <span className="companies-name-text">{company.name}</span>
                </span>
                <span className="companies-meta">
                  {company.role} · {formatPeriod(company)}
                </span>
                <span className="companies-sr"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Companies;
