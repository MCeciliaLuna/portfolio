// El loader se muestra una vez por carga de la página (no cada vez que se vuelve a "/"
// desde /me). La lectura es pura: React puede llamar dos veces al inicializador en StrictMode.
let played = false;

export const markLoaderPlayed = () => {
  played = true;
};

export const shouldPlayLoader = () =>
  !played &&
  !(
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
