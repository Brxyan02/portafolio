import { useEffect, useRef } from "react";
import { avanzar, crearRejilla, empujarDesde, estaQuieta, ondaAlClic, PARAMETROS } from "./fisicaPuntos.ts";
import type { Rejilla } from "./fisicaPuntos.ts";
import { programar, puntero, suscribirPuntero } from "./cuadroCompartido.ts";

const SEPARACION = 30;
const INTERVALO_MS = 33;
const ALFA_BASE = 0.1;
const ALFA_MAXIMO = 0.25;

export default function FondoPuntos() {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const elemento = lienzo.current;
    if (elemento === null) return;
    const contexto = elemento.getContext("2d");
    if (contexto === null) return;
    const cv: HTMLCanvasElement = elemento;
    const cx: CanvasRenderingContext2D = contexto;
    const escala = Math.min(window.devicePixelRatio, 1.5);
    let rejilla: Rejilla = crearRejilla(1, 1, SEPARACION);
    let visible = true;
    let ultimo = 0;
    let anterior = 0;
    let cancelar: (() => void) | null = null;

    function ajustar() {
      const ancho = window.innerWidth;
      const alto = window.innerHeight;
      cv.width = Math.floor(ancho * escala);
      cv.height = Math.floor(alto * escala);
      cx.setTransform(escala, 0, 0, escala, 0, 0);
      rejilla = crearRejilla(ancho, alto, SEPARACION);
      pintar();
    }

    function pintar() {
      cx.clearRect(0, 0, cv.width, cv.height);
      const total = rejilla.origenX.length;
      for (let indice = 0; indice < total; indice += 1) {
        const desX = rejilla.desX[indice] ?? 0;
        const desY = rejilla.desY[indice] ?? 0;
        const energia = Math.min((Math.abs(desX) + Math.abs(desY)) / PARAMETROS.maximo, 1);
        const alfa = ALFA_BASE + (ALFA_MAXIMO - ALFA_BASE) * energia;
        const tamano = 1.6 + energia * 1.6;
        cx.fillStyle = `rgba(74,222,128,${alfa.toFixed(3)})`;
        cx.fillRect((rejilla.origenX[indice] ?? 0) + desX - tamano / 2, (rejilla.origenY[indice] ?? 0) + desY - tamano / 2, tamano, tamano);
      }
    }

    function tarea(ahora: number): boolean {
      if (!visible || document.hidden) return false;
      if (ahora - ultimo < INTERVALO_MS) return true;
      const dt = anterior === 0 ? 0.033 : (ahora - anterior) / 1000;
      anterior = ahora;
      ultimo = ahora;
      const moviendo = puntero.dentro && ahora - puntero.instante < 400;
      if (moviendo) empujarDesde(rejilla, puntero.x, puntero.y, PARAMETROS.radio, PARAMETROS.empuje * 0.6);
      const movimiento = avanzar(rejilla, dt);
      pintar();
      if (estaQuieta(movimiento) && !moviendo) {
        anterior = 0;
        return false;
      }
      return true;
    }

    function despertar() {
      if (cancelar === null || !visible) {
        cancelar?.();
        cancelar = programar((ahora) => {
          const sigue = tarea(ahora);
          if (!sigue) cancelar = null;
          return sigue;
        });
      }
    }

    function alPulsar(evento: PointerEvent) {
      ondaAlClic(rejilla, evento.clientX, evento.clientY);
      despertar();
    }

    const dejarDeEscuchar = suscribirPuntero(despertar);
    document.addEventListener("pointerdown", alPulsar, { passive: true });
    window.addEventListener("resize", ajustar);
    const observador = new IntersectionObserver((registros) => {
      visible = registros.some((registro) => registro.isIntersecting);
      if (visible) despertar();
    });
    observador.observe(cv);
    function alCambiarVisibilidad() {
      if (!document.hidden) despertar();
    }
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    ajustar();

    return () => {
      dejarDeEscuchar();
      cancelar?.();
      observador.disconnect();
      document.removeEventListener("pointerdown", alPulsar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      window.removeEventListener("resize", ajustar);
    };
  }, []);

  return <canvas ref={lienzo} className="fondo-puntos" aria-hidden="true" data-fondo="puntos" />;
}
