import React, { useEffect, useRef, useState } from "react";
import "./ProjectPreview.css";

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Muestra animada de un proyecto: la imagen fija siempre está y el video se dibuja encima.
 * Se reproduce una vez (hasta 5 s) cuando la tarjeta es la central y está a la vista.
 * Es decorativa: la información del proyecto está en el texto de la tarjeta.
 */
const ProjectPreview = ({ imageUrl, videoUrl, active }) => {
  const boxRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduced] = useState(prefersReducedMotion);

  const hasVideo = Boolean(videoUrl) && !reduced && !failed;
  const playing = hasVideo && active && inView;

  useEffect(() => {
    if (!hasVideo || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, [hasVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!playing || !video) {
      return undefined;
    }
    video.currentTime = 0;
    video.play().catch((error) => {
      // AbortError es una pausa nuestra; cualquier otro es que el navegador no lo deja reproducir
      if (error.name !== "AbortError") {
        setFailed(true);
      }
    });
    return () => video.pause();
  }, [playing]);

  return (
    <div ref={boxRef} className="proj-preview">
      <img src={imageUrl} alt="" loading="lazy" decoding="async" width={840} height={438} />
      {hasVideo && (
        <video
          ref={videoRef}
          className={playing ? "is-playing" : undefined}
          src={videoUrl}
          width={840}
          height={438}
          preload="none"
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden="true"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
};

export default ProjectPreview;
