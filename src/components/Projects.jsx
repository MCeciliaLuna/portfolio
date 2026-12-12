import React from "react";
import PinnedCarousel from "./PinnedCarousel";
import data from "../db/data.js";
import "./Projects.css";

const Projects = () => {
  const { projects, profile } = data;
  const featured = projects.filter((project) => project.featured);

  const renderCard = (project, { isCenter }) => {
    const targetLink = project.liveUrl || project.figmaUrl;
    return (
      <article className="proj-card">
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
            tabIndex={isCenter ? 0 : -1}
            aria-label={`Ver sitio de ${project.title} (se abre en una pestaña nueva)`}
          >
            {/* Globo del wireframe: botón circular en lugar del link de texto */}
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </a>
        )}
      </article>
    );
  };

  return (
    <PinnedCarousel
      id="proyectos"
      variant="proj"
      label="06 — Proyectos"
      titleLines={["Hecho y online."]}
      ariaLabel="Proyectos destacados"
      itemName="Proyecto"
      items={featured}
      getKey={(project) => project.id}
      renderCard={renderCard}
      more={() => (
        <a
          className="pc-more"
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver más proyectos
          <span className="proj-sr"> en GitHub (se abre en una pestaña nueva)</span>
        </a>
      )}
    />
  );
};

export default Projects;
