import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { CLAVE_SONIDO, debeIniciarConSonido } from "./preferenciaSonido.ts";
import { programar } from "../efectos/cuadroCompartido.ts";

const SALTO_SEGUNDOS = 5;

function recordarSonido(activado: boolean) {
  try {
    sessionStorage.setItem(CLAVE_SONIDO, activado ? "1" : "0");
  } catch {
    return;
  }
}

function aplicarSonidoRecordado(video: HTMLVideoElement, tieneAudio: boolean) {
  if (debeIniciarConSonido(tieneAudio)) video.muted = false;
}

const PASOS = 1000;

export function formatearTiempo(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "--:--";
  const entero = Math.floor(segundos);
  return `${String(Math.floor(entero / 60))}:${String(entero % 60).padStart(2, "0")}`;
}

function IconoReproducir({ reproduciendo }: { reproduciendo: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      {reproduciendo ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
    </svg>
  );
}

function IconoSonido({ silenciado }: { silenciado: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M3 9v6h4l5 4V5L7 9z" />
      {silenciado ? <path d="M15 9l6 6m0-6l-6 6" stroke="currentColor" strokeWidth="2" fill="none" /> : <path d="M15 8a5 5 0 010 8m2.5-10.5a9 9 0 010 13" stroke="currentColor" strokeWidth="2" fill="none" />}
    </svg>
  );
}

interface Propiedades {
  video: HTMLVideoElement | null;
  tieneAudio: boolean;
  alIniciar: () => void;
}

export function BarraVideo({ video, tieneAudio, alIniciar }: Propiedades) {
  const raiz = useRef<HTMLDivElement>(null);
  const relleno = useRef<HTMLSpanElement>(null);
  const deslizador = useRef<HTMLInputElement>(null);
  const tiempo = useRef<HTMLSpanElement>(null);
  const arrastrando = useRef(false);
  const nodoActual = useRef<HTMLVideoElement | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [silenciado, setSilenciado] = useState(true);
  const [duracion, setDuracion] = useState(Number.NaN);

  function pintar(actual: HTMLVideoElement | null) {
    const duracionActual = actual?.duration ?? Number.NaN;
    const posicion = actual?.currentTime ?? 0;
    const fraccion = Number.isFinite(duracionActual) && duracionActual > 0 ? Math.min(posicion / duracionActual, 1) : 0;
    if (relleno.current !== null) relleno.current.style.transform = `scaleX(${fraccion.toFixed(4)})`;
    if (deslizador.current !== null && !arrastrando.current) {
      deslizador.current.value = String(Math.round(fraccion * PASOS));
      deslizador.current.setAttribute("aria-valuetext", `${formatearTiempo(posicion)} de ${formatearTiempo(duracionActual)}`);
    }
    if (tiempo.current !== null) {
      const texto = `${formatearTiempo(posicion)} / ${formatearTiempo(duracionActual)}`;
      if (tiempo.current.textContent !== texto) tiempo.current.textContent = texto;
    }
  }

  useEffect(() => {
    nodoActual.current = video;
    if (video === null) {
      pintar(null);
      return;
    }
    const nodo = video;
    aplicarSonidoRecordado(nodo, tieneAudio);
    let cancelar: (() => void) | null = null;

    function seguir() {
      cancelar ??= programar(() => {
        pintar(nodo);
        if (nodo.paused || document.hidden) {
          cancelar = null;
          return false;
        }
        return true;
      });
    }

    function sincronizar() {
      setReproduciendo(!nodo.paused);
      setSilenciado(nodo.muted);
      setDuracion(nodo.duration);
      pintar(nodo);
      if (!nodo.paused) seguir();
    }

    function alPintar() {
      pintar(nodo);
    }

    const eventos = ["play", "pause", "ended", "volumechange", "loadedmetadata", "durationchange", "playing"] as const;
    for (const evento of eventos) nodo.addEventListener(evento, sincronizar);
    nodo.addEventListener("timeupdate", alPintar);
    nodo.addEventListener("seeked", alPintar);
    document.addEventListener("visibilitychange", sincronizar);
    sincronizar();
    return () => {
      for (const evento of eventos) nodo.removeEventListener(evento, sincronizar);
      nodo.removeEventListener("timeupdate", alPintar);
      nodo.removeEventListener("seeked", alPintar);
      document.removeEventListener("visibilitychange", sincronizar);
      cancelar?.();
    };
  }, [video, tieneAudio]);

  function alternarReproduccion() {
    const nodo = nodoActual.current;
    if (nodo === null) {
      alIniciar();
      return;
    }
    if (nodo.paused) void nodo.play().catch(() => undefined);
    else nodo.pause();
  }

  function alternarSonido() {
    const nodo = nodoActual.current;
    if (nodo === null || !tieneAudio) return;
    nodo.muted = !nodo.muted;
    recordarSonido(!nodo.muted);
  }

  function moverA(segundos: number) {
    const nodo = nodoActual.current;
    if (nodo === null || !Number.isFinite(nodo.duration)) return;
    nodo.currentTime = Math.min(Math.max(segundos, 0), nodo.duration);
    pintar(nodo);
  }

  function alMoverDeslizador(valor: number) {
    const nodo = nodoActual.current;
    if (nodo === null || !Number.isFinite(nodo.duration)) return;
    nodo.currentTime = (valor / PASOS) * nodo.duration;
    if (relleno.current !== null) relleno.current.style.transform = `scaleX(${String(valor / PASOS)})`;
  }

  function alPulsarDeslizador(evento: KeyboardEvent<HTMLInputElement>) {
    const nodo = nodoActual.current;
    if (nodo === null) return;
    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      evento.stopPropagation();
      moverA(nodo.currentTime + (evento.key === "ArrowRight" ? SALTO_SEGUNDOS : -SALTO_SEGUNDOS));
    } else if (evento.key === "Home") {
      evento.preventDefault();
      moverA(0);
    } else if (evento.key === "End") {
      evento.preventDefault();
      moverA(Number.isFinite(nodo.duration) ? nodo.duration - 0.1 : 0);
    }
  }

  const conVideo = video !== null;
  const alPulsarEscena = useEffectEvent((evento: Event) => {
    if (!(evento instanceof globalThis.KeyboardEvent) || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const destino = evento.target;
    if (destino instanceof Element && destino.closest("input, textarea, select, summary, a")) return;
    const tecla = evento.key.toLowerCase();
    if (tecla === "k" || (tecla === " " && !(destino instanceof Element && destino.closest("button")))) {
      evento.preventDefault();
      alternarReproduccion();
    } else if (tecla === "m") {
      evento.preventDefault();
      alternarSonido();
    }
  });

  useEffect(() => {
    const escena = raiz.current?.closest(".explorador-escenario");
    if (escena === null || escena === undefined) return;
    escena.addEventListener("keydown", alPulsarEscena);
    return () => {
      escena.removeEventListener("keydown", alPulsarEscena);
    };
  }, []);

  return (
    <div ref={raiz} className="barra-video" role="group" aria-label="Reproductor de video" data-reproduciendo={conVideo && reproduciendo}>
      <button type="button" className="barra-video-boton" aria-label={conVideo && reproduciendo ? "Pausar" : "Reproducir"} onClick={alternarReproduccion}>
        <IconoReproducir reproduciendo={conVideo && reproduciendo} />
      </button>
      <span ref={tiempo} className="barra-video-tiempo" aria-hidden="true">
        0:00 / {formatearTiempo(conVideo ? duracion : Number.NaN)}
      </span>
      <span className="barra-video-pista">
        <span className="barra-video-fondo" aria-hidden="true">
          <span ref={relleno} className="barra-video-relleno" />
        </span>
        <input
          ref={deslizador}
          type="range"
          className="barra-video-deslizador"
          min={0}
          max={PASOS}
          step={1}
          defaultValue={0}
          aria-label="Posición del video"
          aria-valuetext="0:00"
          disabled={video === null}
          onPointerDown={() => {
            arrastrando.current = true;
          }}
          onPointerUp={() => {
            arrastrando.current = false;
          }}
          onBlur={() => {
            arrastrando.current = false;
          }}
          onInput={(evento) => {
            alMoverDeslizador(Number(evento.currentTarget.value));
          }}
          onKeyDown={alPulsarDeslizador}
        />
      </span>
      {tieneAudio ? (
        <span className="barra-video-sonido">
          <span className="barra-video-aviso">Con sonido</span>
          <button type="button" className="barra-video-boton" aria-label={!conVideo || silenciado ? "Activar sonido" : "Silenciar"} disabled={!conVideo} onClick={alternarSonido}>
            <IconoSonido silenciado={!conVideo || silenciado} />
          </button>
        </span>
      ) : null}
    </div>
  );
}
