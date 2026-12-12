import React from "react";
import { Tooltip } from "antd";
import {
  FaReact,
  FaChalkboardTeacher,
  FaBrain
} from "react-icons/fa";
import { SiNextdotjs, SiExpress, SiNodedotjs, SiMongodb } from "react-icons/si";
import { MdDesignServices, MdGroup, MdBolt } from "react-icons/md";

import TypewriterText from "./TypewriterText";
import "./Skills.css";

const codeSkills = [
  { name: "React", tooltip: "Creación de interfaces dinámicas mediante componentes reutilizables", color: "var(--acc)", icon: <FaReact aria-hidden="true" /> },
  { name: "Next.js", tooltip: "Aplicaciones de alto rendimiento con renderizado optimizado (SSR/SSG)", color: "var(--ink)", icon: <SiNextdotjs aria-hidden="true" /> },
  { name: "Express.js", tooltip: "Desarrollo de APIs robustas y escalables del lado del servidor", color: "var(--acc)", icon: <SiExpress aria-hidden="true" /> },
  { name: "Node.js", tooltip: "Desarrollo de servicios backend eficientes y escalables", color: "var(--ink)", icon: <SiNodedotjs aria-hidden="true" /> },
  { name: "MongoDB", tooltip: "Modelado y gestión de bases de datos NoSQL", color: "var(--acc)", icon: <SiMongodb aria-hidden="true" /> },
];

const designSkills = [
  { name: "Diseño UX/UI", tooltip: "Arquitectura de información y diseño de interfaces centradas en el usuario", color: "var(--acc)", icon: <MdDesignServices aria-hidden="true" /> },
  { name: "Metodologías Ágiles", tooltip: "Gestión de proyectos con entregas iterativas y mejora continua", color: "var(--acc)", icon: <MdGroup aria-hidden="true" /> },
  { name: "Docencia", tooltip: "Facilitación de aprendizaje y comunicación efectiva de conceptos técnicos", color: "var(--acc)", icon: <FaChalkboardTeacher aria-hidden="true" /> },
  { name: "IA aplicada", tooltip: "Uso de herramientas de IA generativa (Claude Code, Antigravity) para optimizar diseño y desarrollo", color: "var(--acc)", icon: <FaBrain aria-hidden="true" /> },
  { name: "Automatización", tooltip: "Automatización de flujos de marketing y gestión con GoHighLevel (GHL)", color: "var(--ink)", icon: <MdBolt aria-hidden="true" /> },
];

const Skills = () => {
  return (
    <section id="skills" className="skills-section-custom">
      <div className="skills-container">
        <div className="skills-header">
          <p className="skills-subtitle">mi caja de herramientas</p>
          <TypewriterText as="h2" text="Stack" className="skills-title" />
        </div>
        
        <div className="skills-grid-columns">
          <div data-reveal="left" className="skills-column">
            <p className="skills-column-title code-title">código</p>
            <div className="skills-list">
              {codeSkills.map((skill, index) => (
                <Tooltip key={index} title={skill.tooltip} placement="top">
                  <span
                    className="skill-span-item"
                    style={{ "--hover-color": skill.color }}
                  >
                    <span className="skill-icon-prefix">{skill.icon}</span>
                    <span className="skill-name-text">{skill.name}</span>
                  </span>
                </Tooltip>
              ))}
            </div>
          </div>
          
          <div data-reveal="right" data-delay="120" className="skills-column">
            <p className="skills-column-title design-title">diseño &amp; enseñanza</p>
            <div className="skills-list">
              {designSkills.map((skill, index) => (
                <Tooltip key={index} title={skill.tooltip} placement="top">
                  <span
                    className="skill-span-item"
                    style={{ "--hover-color": skill.color }}
                  >
                    <span className="skill-icon-prefix">{skill.icon}</span>
                    <span className="skill-name-text">{skill.name}</span>
                  </span>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
