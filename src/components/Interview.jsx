import React from "react";
import data from "../db/data.js";
import "./Interview.css";

const Interview = () => {
  const { interview } = data;

  return (
    <section id="entrevista" className="interview-section" aria-labelledby="interview-title">
      <div className="interview-container">
        <p className="interview-label" data-reveal="up">09 — Entrevista</p>
        <h2 id="interview-title" className="interview-title" data-reveal="up" data-delay="80">
          {interview.titleLines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h2>
        <p className="interview-subtitle" data-reveal="up" data-delay="160">{interview.subtitle}</p>

        <div className="interview-video-frame" data-reveal="up" data-delay="240">
          <iframe
            id="interview-youtube-embed"
            src={interview.videoUrl}
            title={interview.videoTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default Interview;
