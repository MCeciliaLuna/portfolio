import React from "react";
import data from "../db/data.js";
import "./Projects.css";

const Projects = () => {
  const { projects, profile } = data;
  const featured = projects.filter((project) => project.featured);

  return (
    <section id="proyectos" className="proj-section" aria-labelledby="proj-title">
      <div className="proj-container">
        <p className="proj-label" data-reveal="up">06 — Proyectos</p>
        <h2 id="proj-title" className="proj-title" data-reveal="up" data-delay="80">
          Hecho y online.
        </h2>

        {/* Versión estática: tres tarjetas. La sección fija con scroll va en la fase de animaciones */}
        <ul className="proj-grid">
          {featured.map((project, index) => {
            const targetLink = project.liveUrl || project.figmaUrl;
            return (
              <li
                key={project.id}
                className="proj-card"
                data-reveal="up"
                data-delay={index * 80}
              >
                <img
                  className="proj-card-img"
                  src={project.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={800}
                />
                {project.tags && <p className="proj-card-tags">{project.tags}</p>}
                <h3 className="proj-card-title">{project.title}</h3>
                <p className="proj-card-text">{project.description}</p>
                {targetLink && (
                  <a
                    className="proj-card-link"
                    href={targetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver sitio
                    <span className="proj-sr">
                      {" "}de {project.title} (se abre en una pestaña nueva)
                    </span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <a
          className="proj-more"
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="up"
        >
          Ver más proyectos
          <span className="proj-sr"> en GitHub (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
};

export default Projects;
