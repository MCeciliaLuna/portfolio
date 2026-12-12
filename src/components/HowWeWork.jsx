import React from "react";
import data from "../db/data.js";
import "./HowWeWork.css";

const pad = (n) => String(n).padStart(2, "0");

const HowWeWork = () => {
  const { howWeWork } = data;

  return (
    <section id="como-trabajo" className="how-section" aria-labelledby="how-title">
      <div className="how-container">
        <p className="how-label" data-reveal="up">05 — Cómo trabajo</p>
        <h2 id="how-title" className="how-title" data-reveal="up" data-delay="80">
          {howWeWork.titleLines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h2>
        <p className="how-intro" data-reveal="up" data-delay="160">{howWeWork.intro}</p>

        <ol className="how-list">
          {howWeWork.steps.map((step, index) => (
            <li
              key={step.title}
              className={`how-step how-step-${index % 3}`}
              data-reveal="up"
              data-delay={index * 80}
            >
              <span className="how-num" aria-hidden="true">{pad(index + 1)}</span>
              <h3 className="how-step-title">{step.title}</h3>
              <p className="how-step-text">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowWeWork;
