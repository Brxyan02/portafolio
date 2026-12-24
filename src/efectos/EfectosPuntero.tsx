import { useEffect, useRef } from "react";
import { varianteActual } from "../diseno/variante.ts";
import { acercar, programar, puntero, suscribirPuntero } from "./cuadroCompartido.ts";
import { chispasDeClic } from "./chispas.ts";

const SELECTOR_TARJETA = "[data-resplandor], .panel, .consola-compacta, .logro-tarjeta, .logro-secundario-tarjeta";
const SELECTOR_INTERACTIVO = "a, button, summary, [role='tab'], [role='button'], label, input, select, textarea";
const SELECTOR_CAMPO = "input, textarea, select, [contenteditable='true']";
const RADIO_IMAN = 90;
const FUERZA_IMAN = 0.32;

interface Iman {
  elemento: HTMLElement;
  x: number;
  y: number;
}

export default function EfectosPuntero() {
  const halo = useRef<HTMLDivElement>(null);
  const anillo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const variante = varianteActual();
    const haloElemento = halo.current;
    const anilloElemento = anillo.current;
    let haloX = puntero.x;
    let haloY = puntero.y;
    let anilloX = puntero.x;
    let anilloY = puntero.y;
    let escalaAnillo = 1;
    let objetivoEscala = 1;
    let tarjeta: HTMLElement | null = null;
    let seccionActiva: HTMLElement | null = null;
    let inclinacionX = 0;
    let inclinacionY = 0;
    const imanes = new Map<HTMLElement, Iman>();
    const cuerpo = document.body;
    cuerpo.dataset.cursor = "propio";

    function elegirObjetivo(objetivo: EventTarget | null) {
      if (!(objetivo instanceof Element)) return;
      const interactivo = objetivo.closest(SELECTOR_INTERACTIVO) !== null;
      const campo = objetivo.closest(SELECTOR_CAMPO) !== null;
      objetivoEscala = interactivo ? 1.9 : 1;
      cuerpo.dataset.cursor = campo ? "nativo" : "propio";
      const nueva = objetivo.closest<HTMLElement>(SELECTOR_TARJETA);
      if (nueva !== tarjeta) {
        tarjeta?.style.setProperty("--resplandor", "0");
        tarjeta = nueva;
        tarjeta?.style.setProperty("--resplandor", "1");
      }
      if (variante === "c") {
        const seccion = objetivo.closest<HTMLElement>(".seccion .contenedor");
        if (seccion !== seccionActiva) {
          if (seccionActiva !== null) seccionActiva.style.transform = "";
          seccionActiva = seccion;
        }
      }
    }

    function tarea(ahora: number): boolean {
      let imanActivo = false;
      haloX = acercar(haloX, puntero.x, 0.14);
      haloY = acercar(haloY, puntero.y, 0.14);
      anilloX = acercar(anilloX, puntero.x, 0.32);
      anilloY = acercar(anilloY, puntero.y, 0.32);
      escalaAnillo = acercar(escalaAnillo, objetivoEscala, 0.2);
      if (haloElemento !== null) haloElemento.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(1)}px, 0)`;
      if (anilloElemento !== null) anilloElemento.style.transform = `translate3d(${anilloX.toFixed(1)}px, ${anilloY.toFixed(1)}px, 0) scale(${escalaAnillo.toFixed(3)})`;
      if (tarjeta !== null) {
        const caja = tarjeta.getBoundingClientRect();
        tarjeta.style.setProperty("--px", `${(puntero.x - caja.left).toFixed(0)}px`);
        tarjeta.style.setProperty("--py", `${(puntero.y - caja.top).toFixed(0)}px`);
      }
      for (const iman of imanes.values()) {
        const caja = iman.elemento.getBoundingClientRect();
        const centroX = caja.left + caja.width / 2 - iman.x;
        const centroY = caja.top + caja.height / 2 - iman.y;
        const dx = puntero.x - centroX;
        const dy = puntero.y - centroY;
        const cerca = Math.hypot(dx, dy) < RADIO_IMAN + caja.width / 2;
        const objetivoX = cerca ? dx * FUERZA_IMAN : 0;
        const objetivoY = cerca ? dy * FUERZA_IMAN : 0;
        iman.x = acercar(iman.x, objetivoX, 0.2);
        iman.y = acercar(iman.y, objetivoY, 0.2);
        imanActivo ||= iman.x !== objetivoX || iman.y !== objetivoY;
        iman.elemento.style.transform = `translate3d(${iman.x.toFixed(1)}px, ${iman.y.toFixed(1)}px, 0)`;
      }
      if (variante === "c" && seccionActiva !== null) {
        const caja = seccionActiva.getBoundingClientRect();
        const giroY = ((puntero.x - window.innerWidth / 2) / window.innerWidth) * 8;
        const giroX = ((puntero.y - (caja.top + caja.height / 2)) / window.innerHeight) * -8;
        inclinacionX = acercar(inclinacionX, Math.max(-4, Math.min(4, giroX)), 0.1);
        inclinacionY = acercar(inclinacionY, Math.max(-4, Math.min(4, giroY)), 0.1);
        seccionActiva.style.transform = `perspective(1400px) rotateX(${inclinacionX.toFixed(2)}deg) rotateY(${inclinacionY.toFixed(2)}deg)`;
      }
      const moviendo = ahora - puntero.instante < 300;
      const asentado = haloX === puntero.x && haloY === puntero.y && anilloX === puntero.x && anilloY === puntero.y && escalaAnillo === objetivoEscala;
      return moviendo || !asentado || imanActivo;
    }

    let cancelar: (() => void) | null = null;
    function despertar() {
      cancelar ??= programar((ahora) => {
        const sigue = tarea(ahora);
        if (!sigue) cancelar = null;
        return sigue;
      });
    }

    function alMover(evento: PointerEvent) {
      if (evento.pointerType !== "mouse") return;
      elegirObjetivo(evento.target);
      despertar();
    }

    function registrarImanes() {
      for (const elemento of document.querySelectorAll<HTMLElement>("[data-iman]")) {
        if (!imanes.has(elemento)) imanes.set(elemento, { elemento, x: 0, y: 0 });
      }
    }
    registrarImanes();

    function alPulsar(evento: PointerEvent) {
      if (evento.pointerType !== "mouse" || !(evento.target instanceof Element)) return;
      const boton = evento.target.closest<HTMLElement>("[data-chispas]");
      if (boton !== null) chispasDeClic(evento.clientX, evento.clientY);
    }

    const dejar = suscribirPuntero(alMover);
    document.addEventListener("pointerdown", alPulsar, { passive: true });
    const observador = new MutationObserver(registrarImanes);
    observador.observe(document.body, { childList: true, subtree: true });

    return () => {
      dejar();
      cancelar?.();
      observador.disconnect();
      document.removeEventListener("pointerdown", alPulsar);
      delete cuerpo.dataset.cursor;
      for (const iman of imanes.values()) iman.elemento.style.transform = "";
      if (seccionActiva !== null) seccionActiva.style.transform = "";
    };
  }, []);

  return (
    <>
      <div ref={halo} className="halo-puntero" aria-hidden="true" />
      <div ref={anillo} className="cursor-anillo" aria-hidden="true" />
    </>
  );
}
