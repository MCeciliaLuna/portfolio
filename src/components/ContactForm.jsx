import React, { useState } from "react";
import data from "../db/data.js";
import "./ContactForm.css";

const ContactForm = ({ onSuccess, buttonText = "Enviar mensaje" }) => {
  const { profile, contact } = data;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!name.trim()) {tempErrors.name = "Error: falta tu nombre.";}
    if (!email.trim()) {
      tempErrors.email = "Error: falta tu email.";
    } else if (!/.+@.+\..+/.test(email)) {
      tempErrors.email = "Error: revisá el email, tiene que ser como nombre@dominio.com.";
    }
    if (!message.trim()) {tempErrors.message = "Error: falta tu mensaje. Contame en dos líneas qué necesitás.";}
    
    setErrors(tempErrors);

    const firstError = Object.keys(tempErrors)[0];
    if (firstError) {
      setTimeout(() => {
        const el = document.getElementById(firstError);
        if (el) {el.focus();}
      }, 0);
    }

    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!validate()) {return;}

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("message", message);
      formData.append("_subject", `Nuevo mensaje de ${name} desde Portfolio`);
      formData.append("_captcha", "false");
      formData.append("_template", "table");

      const response = await fetch(
        "https://formsubmit.co/ajax/" + profile.email,
        {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json();

      if (response.ok && result.success !== false) {
        setStatus("success");
        setName("");
        setEmail("");
        setMessage("");
        if (onSuccess) {
          onSuccess();
        }
        setTimeout(() => setStatus(null), 4500);
      } else {
        throw new Error(result.message || "Error submitting form");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("No se pudo copiar el email: ", err);
    }
  };

  return (
    <div className="contact-form-container-custom">
      <form onSubmit={handleSubmit} className="custom-contact-form">
        <div className="form-group">
          <label htmlFor="nombre" className="form-label">Nombre</label>
          <input
            id="nombre"
            type="text"
            name="nombre"
            autoComplete="name"
            spellCheck={false}
            maxLength={100}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) {setErrors({ ...errors, name: false });}
            }}
            placeholder="Ej.: Laura, de Estudio Norte"
            className={`form-input ${errors.name ? "error" : ""}`}
            disabled={loading || status === "success"}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={100}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {setErrors({ ...errors, email: false });}
            }}
            placeholder="Ej.: laura@estudionorte.com"
            className={`form-input ${errors.email ? "error" : ""}`}
            disabled={loading || status === "success"}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="mensaje" className="form-label">Mensaje</label>
          <textarea
            id="mensaje"
            name="mensaje"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) {setErrors({ ...errors, message: false });}
            }}
            maxLength={500}
            rows={4}
            placeholder="Ej.: Tengo una inmobiliaria y quiero publicar mis propiedades sin depender de portales."
            className={`form-textarea ${errors.message ? "error" : ""}`}
            disabled={loading || status === "success"}
          ></textarea>
          {errors.message && <span className="field-error">{errors.message}</span>}
          <span className="char-counter">{message.length} / 500</span>
        </div>

        <button
          type="submit"
          className="form-submit-btn"
          data-guide=""
          aria-describedby="form-privacy"
          disabled={loading || status === "success"}
        >
          {loading ? "Enviando…" : status === "success" ? "¡Enviado!" : buttonText}
        </button>
        <p id="form-privacy" className="form-privacy">{contact.privacyNote}</p>
      </form>

      {status === "success" && (
        <div className="form-success-overlay" aria-live="polite">
          <span className="success-heading">¡Mensaje Enviado!</span>
          <span className="success-desc">¡Gracias! Tu mensaje fue enviado — te respondo pronto ✦</span>
        </div>
      )}

      {status === "error" && (
        <div className="form-error-overlay" aria-live="polite">
          <span className="error-desc">
            Ups, ocurrió un error. Podés escribirme a: <strong>{profile.email}</strong>
          </span>
          <button
            type="button"
            className="error-copy-btn"
            onClick={handleCopyEmail}
          >
            {copied ? "¡Copiado!" : "Copiar email"}
          </button>
        </div>
      )}
    </div>
  );
};

export default ContactForm;
