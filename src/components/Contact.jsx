import React, { useRef } from "react";
import ContactForm from "./ContactForm";

import data from "../db/data.js";
import SplitHeading from "./SplitHeading";
import { applyParallax, useScrollFrame } from "../utils/useScrollFrame";
import "./Contact.css";

const Contact = () => {
  const { profile, contact } = data;
  const currentYear = new Date().getFullYear();
  const echoRef = useRef(null);

  // Eco «Charlemos» de fondo con parallax (wireframe: data-par -0.1)
  useScrollFrame(({ vh, reduced }) => applyParallax(echoRef.current, -0.1, vh, reduced));

  // Redes como links de texto, como en el pie del wireframe
  const socialLinks = [
    { name: "LinkedIn", url: profile.linkedin, external: true },
    { name: "GitHub", url: profile.github, external: true },
    { name: "Email", url: `mailto:${profile.email}`, external: false },
  ];

  return (
    <section id="contacto" className="contact-section" aria-labelledby="contact-title">
      <div ref={echoRef} className="contact-echo" aria-hidden="true">Charlemos</div>
      <div className="contact-container">
        <div className="contact-info">
          <p className="contact-label" data-reveal="up">10 — Contacto</p>
          <SplitHeading as="h2" id="contact-title" className="contact-title" lines={["Charlemos"]} />
          <p className="contact-intro" data-reveal="up" data-delay="160">{contact.intro}</p>
          <p className="contact-email" data-reveal="up" data-delay="200">
            <a className="contact-link" href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </div>

        <div className="contact-form-col" data-reveal="up" data-delay="120">
          <ContactForm />
        </div>
      </div>

      <div className="contact-foot">
        <div className="contact-foot-text">
          <span className="contact-claim">{contact.claim}</span>
          <span className="contact-legal">
            © {currentYear} {contact.legalName} · {contact.legalRest}
          </span>
        </div>
        <nav aria-label="Redes" className="contact-socials">
          {socialLinks.map((link) => (
            <a
              key={link.name}
              className="contact-link"
              href={link.url}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.name}
              {link.external && <span className="contact-sr"> (se abre en una pestaña nueva)</span>}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default Contact;
