import React from "react";
import { GithubOutlined } from "@ant-design/icons";
import PinnedCarousel from "./PinnedCarousel";
import ProjectPreview from "./ProjectPreview";
import data from "../db/data.js";
import "./Projects.css";

// Destacados primero y después el resto, en el orden de data.js
const ordered = [
  ...data.projects.filter((project) => project.featured),
  ...data.projects.filter((project) => !project.featured),
];

// Qué botón lleva la tarjeta: sitio (o prototipo de Figma), repositorio o ninguno
const linkOf = (project) => {
  if (project.liveUrl) {
    return { href: project.liveUrl, kind: "web", label: `Ver sitio de ${project.title}` };
  }
  if (project.figmaUrl) {
    return { href: project.figmaUrl, kind: "web", label: `Ver prototipo de ${project.title}` };
  }
  if (project.repoUrl) {
    return { href: project.repoUrl, kind: "repo", label: `Ver repositorio de ${project.title} en GitHub` };
  }
  return null;
};

const Projects = () => {
  const renderCard = (project, { isCenter }) => {
    const link = linkOf(project);
    return (
      <article className="proj-card">
        <ProjectPreview imageUrl={project.imageUrl} videoUrl={project.videoUrl} active={isCenter} />
        {project.tags && <p className="proj-card-tags">{project.tags}</p>}
        <div className="proj-card-head">
          <h3 className="proj-card-title">{project.title}</h3>
          {link && (
            <a
              className="proj-card-link"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isCenter ? 0 : -1}
              aria-label={`${link.label} (se abre en una pestaña nueva)`}
            >
              {link.kind === "repo" ? (
                <GithubOutlined />
              ) : (
                // Globo del wireframe: botón circular en lugar del link de texto
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              )}
            </a>
          )}
        </div>
        <p className="proj-card-text">{project.description}</p>
        {project.highlight && <p className="proj-card-highlight">{project.highlight}</p>}
      </article>
    );
  };

  return (
    <PinnedCarousel
      id="proyectos"
      variant="proj"
      label="06 — Proyectos"
      titleLines={["Hecho y online."]}
      ariaLabel="Proyectos"
      itemName="Proyecto"
      items={ordered}
      getKey={(project) => project.id}
      renderCard={renderCard}
      more={({ jump }) => (
        <button type="button" className="pc-more" onClick={jump}>
          Ver más proyectos
        </button>
      )}
    />
  );
};

export default Projects;
