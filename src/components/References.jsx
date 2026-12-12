import { LinkedinOutlined } from "@ant-design/icons";
import PinnedCarousel from "./PinnedCarousel";
import { usePublishedReferences } from "../utils/usePublishedReferences";
import "./References.css";

// Mismas etiquetas que usa el formulario del Portal de Referencias (RoleSelector)
const roleLabels = {
  employer: "Empleador",
  peer: "Compañero",
  student: "Estudiante a cargo",
};

// El texto lo escriben terceros: sólo se enlaza si es un perfil https de LinkedIn
const getSafeLinkedinUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const isLinkedin = host === "linkedin.com" || host.endsWith(".linkedin.com");
    return url.protocol === "https:" && isLinkedin ? url.href : null;
  } catch {
    return null;
  }
};

const References = () => {
  const { status, references } = usePublishedReferences();

  if (status !== "ready" || references.length === 0) {
    return null;
  }

  const renderCard = (ref, { isCenter }) => {
    const fullName = [ref.firstName, ref.lastName].filter(Boolean).join(" ");
    const roleLabel = roleLabels[ref.role];
    const linkedinUrl = getSafeLinkedinUrl(ref.linkedin);

    return (
      <figure className={`references-card${ref.isFeatured ? " references-card--featured" : ""}`}>
        {/* Texto plano de un tercero. Si es largo, la tarjeta central se desplaza y se alcanza con Tab */}
        <blockquote className="references-text" tabIndex={isCenter ? 0 : -1}>
          “{ref.recommendation}”
        </blockquote>
        <figcaption className="references-author">
          <span className="references-author-info">
            <span className="references-author-name">{fullName}</span>
            {roleLabel && <span className="references-author-role">{roleLabel}</span>}
          </span>
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="references-linkedin"
              aria-label={`Perfil de LinkedIn de ${fullName}`}
              tabIndex={isCenter ? 0 : -1}
            >
              <LinkedinOutlined />
            </a>
          )}
        </figcaption>
      </figure>
    );
  };

  return (
    <PinnedCarousel
      id="referencias"
      variant="refs"
      label="03 — Referencias"
      titleLines={["Lo que dicen", "de mi trabajo."]}
      ariaLabel="Referencias"
      itemName="Referencia"
      items={references}
      getKey={(ref, index) => ref.id ?? index}
      renderCard={renderCard}
      more={({ jump }) => (
        <button type="button" className="pc-more" onClick={jump}>
          Ver más referencias
        </button>
      )}
    />
  );
};

export default References;
