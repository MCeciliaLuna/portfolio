import React from "react";
import data from "../db/data.js";
import "./Stack.css";

const Stack = () => {
  const { stack } = data;

  return (
    <section id="stack" className="stack-section" aria-labelledby="stack-title">
      <div className="stack-container">
        <p className="stack-label" data-reveal="up">07 — Stack</p>
        <h2 id="stack-title" className="stack-title" data-reveal="up" data-delay="80">
          {stack.titleLines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h2>
        <p className="stack-intro" data-reveal="up" data-delay="160">{stack.intro}</p>

        {/* Versión estática: lista por grupos. La órbita de íconos va en la fase de animaciones */}
        <dl className="stack-groups">
          {stack.groups.map((group, index) => (
            <div
              key={group.label}
              className="stack-group"
              data-reveal="up"
              data-delay={index * 80}
            >
              <dt className="stack-group-label">{group.label}</dt>
              <dd className="stack-group-items">{group.items.join(" / ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Stack;
