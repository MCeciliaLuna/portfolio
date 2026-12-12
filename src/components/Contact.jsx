import React from "react";
import { LinkedinOutlined, GithubOutlined, MailOutlined } from "@ant-design/icons";
import ContactForm from "./ContactForm";

import data from "../db/data.js";
import SplitHeading from "./SplitHeading";
import "./Contact.css";

const Contact = () => {
  const { profile, contact } = data;
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { name: "LinkedIn", url: profile.linkedin, icon: <LinkedinOutlined />, external: true },
    { name: "GitHub", url: profile.github, icon: <GithubOutlined />, external: true },
    { name: "Email", url: `mailto:${profile.email}`, icon: <MailOutlined />, external: false },
  ];

  return (
    <section id="contacto" className="contact-section" aria-labelledby="contact-title">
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
              className="contact-social"
              href={link.url}
              aria-label={link.external ? `${link.name} (se abre en una pestaña nueva)` : link.name}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.icon}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default Contact;
