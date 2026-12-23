/**
 * Graba la muestra animada de cada proyecto: un MP4 de hasta 5 s y su imagen fija.
 *
 *   node scripts/grabar-proyectos.mjs bless portal
 *   node scripts/grabar-proyectos.mjs            (todos)
 *
 * Necesita Google Chrome y ImageMagick (`convert`). Abre Chrome con un perfil descartable, sin
 * usar tus sesiones. Solo mira páginas públicas: una vez cargada cada página, bloquea todo
 * pedido que no sea de lectura, así que ningún formulario puede enviarse.
 */
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const VIDEOS = path.join(RAIZ, "public/videos/projects");
const IMAGENES = path.join(RAIZ, "public/images/projects");

const ANCHO = 1200;
const ALTO = 625;
const SALIDA = { ancho: 840, alto: 438 }; // la card mide 420 px: es el doble, para pantallas retina
const FPS = 25;
const MAX_SEGUNDOS = 5;
const BITRATE = 1_600_000;
const ALTO_BARRA = 64; // barra con la URL, solo en las escenas que la piden

// Prototipo de Plan Go desde una pantalla puntual, sin la interfaz de Figma
const planGo = (pantalla) =>
  `https://www.figma.com/proto/PIE5e4ga4ndZ4NrSnD9VOz/Pantallas-Finales?page-id=0%3A1&node-id=${pantalla}&scaling=scale-down&content-scaling=fixed&starting-point-node-id=${pantalla}&hide-ui=1`;
const PLAN_GO = { espera: "canvas", asienta: 9000, cierra: "text=No permitir cookies", altoVentana: 1100, recorteY: 60 };

// «Rechazar todo» del aviso de cookies de la web de SIGMMA
const SIN_COOKIES = "text=Rechazar todo";

// Cada escena abre una URL y dura `segundos`. `desde` y `hasta`: recorrido vertical, en px.
// `cierra`: aviso que tapa la página (selector CSS o «text=…»). `ruedas`: segundos en los que gira
// la rueda del mouse, para las webs que manejan su propio scroll. `teclas`: segundos en los que avanza
// el prototipo. `altoVentana` y `recorteY`: ventana más alta de la que se graba solo una franja.
const PROYECTOS = {
  bless: [
    { url: "https://www.blessinmobiliaria.com/", segundos: 2.6, desde: 0, hasta: 900, pausa: 0.7 },
    { url: "https://www.blessinmobiliaria.com/propiedades", segundos: 2.4, desde: 0, hasta: 620, pausa: 0.5 },
  ],
  sigmma: [
    { url: "https://web.sigmma.net/", segundos: 2.8, desde: 0, hasta: 1100, pausa: 0.7, cierra: SIN_COOKIES },
    { url: "https://web.sigmma.net/modulos.html", segundos: 2.2, desde: 0, hasta: 600, pausa: 0.5, cierra: SIN_COOKIES },
  ],
  fundacion: [{ url: "https://valoresparamiciudadtuc.org/", segundos: 5, desde: 0, hasta: 2200, pausa: 0.8 }],
  iglesia: [
    { url: "https://iglesiadecristotuc.org/", segundos: 5, desde: 0, hasta: 2200, pausa: 0.8, cierra: ".ant-modal-close" },
  ],
  asesor: [
    { url: "https://santiagoposse-rcmora.vercel.app/", segundos: 1.8, desde: 0, hasta: 0 },
    { url: "https://santiagoposse-rcmora.vercel.app/informacion", segundos: 3.2, desde: 0, hasta: 1500, pausa: 0.4 },
  ],
  fortin: [{ url: "https://fortintucumano.netlify.app/", segundos: 5, asienta: 9000, ruedas: [0.9, 2.2, 3.5] }],
  plango: [
    { ...PLAN_GO, url: planGo("9-1115"), segundos: 1 },
    { ...PLAN_GO, url: planGo("1-700"), segundos: 4, teclas: [1.2, 2.6] },
  ],
  portal: [
    { url: "https://app.sigmma.net/375/volandotours", segundos: 2.4, barra: true, tipeaUrl: 0.7, espera: "input" },
    {
      url: "https://app.sigmma.net/375/volandotours/authentication/sign-up",
      segundos: 2.6,
      barra: true,
      espera: "input",
      // Datos ficticios. Sin contraseña y sin tocar CREAR.
      escribe: [
        { indice: 0, texto: "1234" },
        { indice: 1, texto: "pax.prueba@ejemplo.com" },
      ],
    },
  ],
};

// Segundo del que sale la imagen fija; por defecto, el primer cuadro (así el video arranca sin salto)
const SEGUNDO_FIJA = { portal: 2.2, fundacion: 0.7, plango: 3 };

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Abre Chrome y habla con él por dos tuberías (sin puerto ni dependencias). */
const abrirChrome = (perfil) => {
  const proceso = spawn(
    "google-chrome",
    [
      "--headless=new",
      "--remote-debugging-pipe",
      `--user-data-dir=${perfil}`,
      "--no-first-run",
      "--hide-scrollbars",
      "--mute-audio",
      "--enable-unsafe-swiftshader", // WebGL sin placa de video: lo pide el prototipo de Figma
      "--autoplay-policy=no-user-gesture-required",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] }
  );
  const [, , , entrada, salida] = proceso.stdio;
  const pendientes = new Map();
  const oyentes = new Set();
  let id = 0;
  let resto = Buffer.alloc(0);
  salida.on("data", (parte) => {
    resto = Buffer.concat([resto, parte]);
    let fin;
    while ((fin = resto.indexOf(0)) !== -1) {
      const mensaje = JSON.parse(resto.subarray(0, fin).toString("utf8"));
      resto = resto.subarray(fin + 1);
      if (mensaje.id) {
        const { resolve, reject } = pendientes.get(mensaje.id);
        pendientes.delete(mensaje.id);
        if (mensaje.error) {
          reject(new Error(mensaje.error.message));
        } else {
          resolve(mensaje.result);
        }
      } else {
        oyentes.forEach((oyente) => oyente(mensaje));
      }
    }
  });
  const enviar = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      id += 1;
      pendientes.set(id, { resolve, reject });
      entrada.write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
    });
  const cerrar = () =>
    new Promise((resolve) => {
      proceso.once("close", resolve);
      enviar("Browser.close").catch(() => {});
    });
  return { enviar, oyentes, cerrar };
};

/** Pestaña nueva al frente: en una de fondo no corren las animaciones de entrada. */
const abrirPestana = async (chrome, ancho, alto) => {
  const { targetId } = await chrome.enviar("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await chrome.enviar("Target.attachToTarget", { targetId, flatten: true });
  const cdp = (method, params) => chrome.enviar(method, params, sessionId);
  await cdp("Page.enable");
  await cdp("Page.bringToFront");
  await cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  await cdp("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false });
  const evaluar = async (expression) => {
    const { result, exceptionDetails } = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };
  return { cdp, evaluar, sessionId, cerrar: () => chrome.enviar("Target.closeTarget", { targetId }) };
};

const esperarA = async (evaluar, expresion, ms) => {
  const limite = Date.now() + ms;
  while (Date.now() < limite) {
    if (await evaluar(expresion).catch(() => false)) {
      return;
    }
    await esperar(200);
  }
  throw new Error(`No apareció a tiempo: ${expresion}`);
};

/** Desde acá la página solo puede leer: cualquier POST, PUT, PATCH o DELETE falla. */
const bloquearEnvios = async (chrome, pestana) => {
  chrome.oyentes.add((mensaje) => {
    if (mensaje.sessionId !== pestana.sessionId || mensaje.method !== "Fetch.requestPaused") {
      return;
    }
    const { requestId, request } = mensaje.params;
    const lectura = ["GET", "HEAD", "OPTIONS"].includes(request.method);
    const respuesta = lectura
      ? pestana.cdp("Fetch.continueRequest", { requestId })
      : pestana.cdp("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
    respuesta.catch(() => {});
  });
  await pestana.cdp("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
};

const suavizar = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const grabarEscena = async (chrome, escena) => {
  const altoPagina = escena.barra ? ALTO - ALTO_BARRA : ALTO;
  const pestana = await abrirPestana(chrome, ANCHO, escena.altoVentana ?? altoPagina);
  const { cdp, evaluar } = pestana;
  await cdp("Page.navigate", { url: escena.url });
  await esperarA(evaluar, "document.readyState === 'complete' && location.href !== 'about:blank'", 30_000);
  if (escena.espera) {
    await esperarA(evaluar, `document.querySelectorAll(${JSON.stringify(escena.espera)}).length > 0`, 30_000);
  }
  await esperar(escena.asienta ?? 2500);
  await bloquearEnvios(chrome, pestana);

  // Recorrida previa: baja y vuelve, para que carguen las imágenes diferidas y terminen las entradas
  const desde = escena.desde ?? 0;
  const hasta = escena.hasta ?? desde;
  await evaluar(`(async () => {
    for (let y = 0; y <= ${hasta + altoPagina}; y += 250) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo({ top: ${desde}, behavior: "instant" });
  })()`);
  await esperar(1200);
  if (escena.cierra) {
    const [, texto] = escena.cierra.match(/^text=(.*)$/) ?? [];
    const boton = texto
      ? `[...document.querySelectorAll("button")].find((b) => b.textContent.trim() === ${JSON.stringify(texto)})`
      : `document.querySelector(${JSON.stringify(escena.cierra)})`;
    // Si ya se cerró en una escena anterior, no aparece: no es un error
    await esperarA(evaluar, `Boolean(${boton})`, 6000).then(
      () => evaluar(`${boton}.click()`),
      () => console.warn(`${escena.url}: no apareció el aviso a cerrar`)
    );
    await esperar(900);
  }

  const total = Math.round(escena.segundos * FPS);
  const letras = (escena.escribe ?? []).flatMap(({ indice, texto }) => [...texto].map((letra) => ({ indice, letra })));
  const cuadros = [];
  let escritas = 0;
  let enfocado = -1;
  for (let i = 0; i < total; i += 1) {
    const segundo = i / FPS;
    if (hasta !== desde) {
      const pausa = escena.pausa ?? 0.5;
      const avance = Math.min(Math.max((segundo - pausa) / (escena.segundos - pausa - 0.3), 0), 1);
      await evaluar(`window.scrollTo({ top: ${desde + (hasta - desde) * suavizar(avance)}, behavior: "instant" })`);
    }
    if (escena.ruedas?.some((r) => Math.round(r * FPS) === i)) {
      await cdp("Input.dispatchMouseEvent", { type: "mouseWheel", x: ANCHO / 2, y: altoPagina / 2, deltaX: 0, deltaY: 120 });
    }
    if (escena.teclas?.some((t) => Math.round(t * FPS) === i)) {
      const tecla = { key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 };
      await cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", ...tecla });
      await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...tecla });
    }
    // Escribe entre los 0,4 s y el 80 % de la escena
    const objetivo = Math.min(letras.length, Math.max(0, Math.round(((segundo - 0.4) / (escena.segundos * 0.8 - 0.4)) * letras.length)));
    while (escritas < objetivo) {
      const { indice, letra } = letras[escritas];
      if (indice !== enfocado) {
        await evaluar(`document.querySelectorAll("input")[${indice}].focus({ preventScroll: true })`);
        enfocado = indice;
      }
      await cdp("Input.insertText", { text: letra });
      escritas += 1;
    }
    const { data } = await cdp("Page.captureScreenshot", {
      format: "jpeg",
      quality: 92,
      ...(escena.altoVentana && { clip: { x: 0, y: escena.recorteY, width: ANCHO, height: altoPagina, scale: 1 } }),
    });
    const visible = escena.url.replace(/^https:\/\//, "");
    const tipeadas = escena.tipeaUrl ? Math.round((segundo / escena.tipeaUrl) * visible.length) : visible.length;
    cuadros.push({
      data,
      barra: escena.barra ? visible.slice(0, tipeadas) : null,
      // Mientras se escribe la dirección, la página todavía no se ve
      vacia: Boolean(escena.tipeaUrl) && tipeadas < visible.length,
    });
  }
  await pestana.cerrar();
  return cuadros;
};

/** Arma el MP4 dentro de Chrome, dibujando cada cuadro en un canvas. */
const codificar = async (chrome, cuadros, cuadroFijo) => {
  const pestana = await abrirPestana(chrome, SALIDA.ancho, SALIDA.alto);
  await pestana.evaluar("window.cuadros = []; true");
  for (const cuadro of cuadros) {
    await pestana.evaluar(`window.cuadros.push(${JSON.stringify(cuadro)}); true`);
  }
  const resultado = await pestana.evaluar(`(async () => {
    const lienzo = document.createElement("canvas");
    lienzo.width = ${SALIDA.ancho};
    lienzo.height = ${SALIDA.alto};
    const ctx = lienzo.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    const escala = ${SALIDA.ancho / ANCHO};
    const imagenes = await Promise.all(window.cuadros.map(async ({ data }) => {
      const img = new Image();
      img.src = "data:image/jpeg;base64," + data;
      await img.decode();
      return img;
    }));
    const dibujar = (i) => {
      const { barra, vacia } = window.cuadros[i];
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, ${ANCHO}, ${ALTO});
      if (!vacia) {
        ctx.drawImage(imagenes[i], 0, barra === null ? 0 : ${ALTO_BARRA});
      }
      if (barra !== null) {
        ctx.fillStyle = "#e9e9ec";
        ctx.fillRect(0, 0, ${ANCHO}, ${ALTO_BARRA});
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(24, 11, ${ANCHO - 48}, ${ALTO_BARRA - 22}, 21);
        ctx.fill();
        ctx.fillStyle = "#202124";
        ctx.font = "26px sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText(barra, 48, ${ALTO_BARRA / 2 + 1});
      }
    };
    const pista = lienzo.captureStream(0);
    const grabador = new MediaRecorder(pista, { mimeType: "video/mp4;codecs=avc1.4D401F", videoBitsPerSecond: ${BITRATE} });
    const partes = [];
    grabador.ondataavailable = (e) => partes.push(e.data);
    const listo = new Promise((r) => { grabador.onstop = r; });
    dibujar(0);
    grabador.start();
    const inicio = performance.now();
    for (let i = 0; i < imagenes.length; i += 1) {
      dibujar(i);
      pista.getVideoTracks()[0].requestFrame();
      const falta = inicio + ((i + 1) * 1000) / ${FPS} - performance.now();
      await new Promise((r) => setTimeout(r, Math.max(falta, 0)));
    }
    grabador.stop();
    await listo;
    const base64 = (blob) => new Promise((r) => {
      const lector = new FileReader();
      lector.onload = () => r(lector.result.split(",")[1]);
      lector.readAsDataURL(blob);
    });
    dibujar(${cuadroFijo});
    const fija = await new Promise((r) => lienzo.toBlob(r, "image/png"));
    return { video: await base64(new Blob(partes)), fija: await base64(fija) };
  })()`);
  await pestana.cerrar();
  return resultado;
};

const pedidos = process.argv.slice(2);
const desconocidos = pedidos.filter((id) => !PROYECTOS[id]);
if (desconocidos.length) {
  console.error(`No existe: ${desconocidos.join(", ")}. Opciones: ${Object.keys(PROYECTOS).join(", ")}`);
  process.exit(1);
}

const temporal = mkdtempSync(path.join(tmpdir(), "grabar-proyectos-"));
const chrome = abrirChrome(path.join(temporal, "perfil"));
try {
  mkdirSync(VIDEOS, { recursive: true });
  for (const id of pedidos.length ? pedidos : Object.keys(PROYECTOS)) {
    const segundos = PROYECTOS[id].reduce((suma, escena) => suma + escena.segundos, 0);
    if (segundos > MAX_SEGUNDOS) {
      throw new Error(`${id} dura ${segundos} s: el máximo es ${MAX_SEGUNDOS}`);
    }
    const cuadros = [];
    for (const escena of PROYECTOS[id]) {
      cuadros.push(...(await grabarEscena(chrome, escena)));
    }
    const { video, fija } = await codificar(chrome, cuadros, Math.round((SEGUNDO_FIJA[id] ?? 0) * FPS));
    const destinoVideo = path.join(VIDEOS, `${id}.mp4`);
    const destinoImagen = path.join(IMAGENES, `${id}.webp`);
    const png = path.join(temporal, `${id}.png`);
    writeFileSync(destinoVideo, Buffer.from(video, "base64"));
    writeFileSync(png, Buffer.from(fija, "base64"));
    execFileSync("convert", [png, "-quality", "82", destinoImagen]);
    const kb = (archivo) => `${(statSync(archivo).size / 1000).toFixed(0)} kB`;
    console.log(`${id}: ${segundos} s, video ${kb(destinoVideo)}, imagen ${kb(destinoImagen)}`);
  }
} finally {
  await chrome.cerrar();
  rmSync(temporal, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
