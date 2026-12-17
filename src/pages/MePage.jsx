import { useEffect, useState, useCallback } from "react";
import SEO from "../components/SEO";
import Loader from "../components/Loader";
import MeLink from "../components/MeLink";
import DynamicIcon from "../components/DynamicIcon";
import { shouldPlayLoader } from "../utils/loaderState";
import meData from "../db/me.json";
import "./MePage.css";

// La página entra cuando la mancha del loader libera la pantalla (a los 2,2 s de su recorrido de 3,2 s)
const ENTER_AFTER_LOADER_MS = 2200;

const pad = (n) => String(n).padStart(2, "0");

const MePage = () => {
  const { name, socialLabel, closing, socialMedia, websites } = meData;

  // Se decide una sola vez al montar: el loader corre una vez por carga y no con movimiento reducido
  const [playLoader] = useState(shouldPlayLoader);
  const [showLoader, setShowLoader] = useState(playLoader);
  const [entered, setEntered] = useState(!playLoader);
  const handleLoaderDone = useCallback(() => setShowLoader(false), []);

  useEffect(() => {
    if (!playLoader) {
      return undefined;
    }
    const timer = setTimeout(() => setEntered(true), ENTER_AFTER_LOADER_MS);
    return () => clearTimeout(timer);
  }, [playLoader]);

  return (
    <main className={`me-page${entered ? " me-on" : ""}`} aria-label={`Links de ${name}`}>
      <SEO
        title="Enlaces | María Cecilia Luna"
        description="Portfolio, entrevista, LinkedIn y GitHub de María Cecilia Luna, diseño y desarrollo web en Tucumán."
        url="/me"
      />
      {showLoader && <Loader onDone={handleLoaderDone} />}

      <div className="me-layout">
        {/* Foto: círculo de acento y recorte que asoma por abajo (decorativa) */}
        <div className="me-art" aria-hidden="true">
          <div className="me-ci" />
          {/* Mobile usa el mismo recorte cuadrado que el Hero mobile */}
          <picture style={{ display: "contents" }}>
            <source media="(max-width: 880px)" srcSet="/images/perfil-recorte.webp" width={1194} height={1194} />
            <img
              className="me-img"
              src="/images/perfil-hero.webp"
              alt=""
              width={640}
              height={960}
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="me-c">
          <h1 className="me-name me-fu" style={{ "--d": ".2s" }}>{name}</h1>

          <nav aria-label="Links principales" className="me-fu" style={{ "--d": ".2s" }}>
            <ul className="me-ul me-fls">
              {websites.map((website, index) => (
                <li key={website.id}>
                  <MeLink
                    index={index}
                    number={pad(index + 1)}
                    title={website.title}
                    description={website.description}
                    url={website.url}
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div className="me-sec me-fu" style={{ "--d": ".8s" }}>
            <div>
              <p className="me-lab">{socialLabel}</p>
              <ul className="me-ul me-socs" aria-label="Redes y contacto">
                {socialMedia.map((social) => {
                  const isMail = social.url.startsWith("mailto:");
                  return (
                    <li key={social.id}>
                      <a
                        className="me-soc"
                        href={social.url}
                        aria-label={isMail ? "Escribime" : `${social.title}, se abre en una pestaña nueva`}
                        {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      >
                        <DynamicIcon iconName={social.icon} aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="me-foot me-fu" style={{ "--d": ".9s" }}>
              {closing.before}
              <strong>{closing.strong}</strong>
              {closing.after}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MePage;
