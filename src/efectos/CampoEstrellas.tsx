import { useEffect, useMemo, useRef } from "react";
import { suscribirDesplazamiento } from "../diseno/desplazamiento.ts";
import { acercar, programar, puntero, suscribirPuntero } from "./cuadroCompartido.ts";
import { desplazamientoDeCapa, generarEstrellas, sombrasDeCapa } from "./estrellas.ts";

const PERSPECTIVA = 1000;

const capas = [
  { cantidad: 46, tamano: 1, factor: 0.05, z: -900, color: "rgb(134 239 172 / 0.55)", semilla: 11 },
  { cantidad: 26, tamano: 2, factor: 0.12, z: -520, color: "rgb(74 222 128 / 0.6)", semilla: 23 },
  { cantidad: 12, tamano: 3, factor: 0.22, z: -240, color: "rgb(187 247 208 / 0.7)", semilla: 37 },
] as const;

export default function CampoEstrellas() {
  const escena = useRef<HTMLDivElement>(null);
  const elementos = useRef<(HTMLDivElement | null)[]>([]);
  const sombras = useMemo(() => capas.map((capa) => sombrasDeCapa(generarEstrellas(capa.cantidad, capa.semilla), capa.color)), []);

  useEffect(() => {
    let giroX = 0;
    let giroY = 0;
    let scroll = window.scrollY;
    let cancelar: (() => void) | null = null;

    function pintar() {
      const alto = window.innerHeight;
      capas.forEach((capa, indice) => {
        const nodo = elementos.current[indice];
        if (nodo === null || nodo === undefined) return;
        const escala = (PERSPECTIVA - capa.z) / PERSPECTIVA;
        const y = desplazamientoDeCapa(scroll, capa.factor * escala, alto * escala);
        nodo.style.transform = `translate3d(0, ${y.toFixed(1)}px, ${String(capa.z)}px) scale(${escala.toFixed(3)})`;
      });
      if (escena.current !== null) escena.current.style.transform = `rotateX(${giroX.toFixed(2)}deg) rotateY(${giroY.toFixed(2)}deg)`;
    }

    function tarea(): boolean {
      const objetivoY = ((puntero.x / window.innerWidth) - 0.5) * 6;
      const objetivoX = ((puntero.y / window.innerHeight) - 0.5) * -6;
      giroX = acercar(giroX, objetivoX, 0.06);
      giroY = acercar(giroY, objetivoY, 0.06);
      pintar();
      const quieto = giroX === objetivoX && giroY === objetivoY;
      if (quieto) cancelar = null;
      return !quieto;
    }

    function despertar() {
      cancelar ??= programar(tarea);
    }

    const dejarPuntero = suscribirPuntero(despertar);
    const dejarScroll = suscribirDesplazamiento((estado) => {
      scroll = estado.y;
      pintar();
    });
    pintar();
    return () => {
      dejarPuntero();
      dejarScroll();
      cancelar?.();
    };
  }, []);

  return (
    <div className="estrellas" aria-hidden="true" data-fondo="estrellas">
      <div ref={escena} className="estrellas-escena">
        {capas.map((capa, indice) => (
          <div
            key={capa.semilla}
            ref={(nodo) => {
              elementos.current[indice] = nodo;
            }}
            className="estrellas-capa"
            style={{ width: capa.tamano, height: capa.tamano, boxShadow: sombras[indice] }}
          />
        ))}
      </div>
    </div>
  );
}
