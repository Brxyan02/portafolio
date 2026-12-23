import { useRef } from "react";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const CARACTERES = "01<>/{}[]#$%&*+=";
const DURACION = 780;

function mezclar(texto: string, resueltos: number): string {
  return texto.replaceAll(/[\p{L}\p{N}]/gu, (caracter, posicion: number) =>
    posicion < resueltos ? caracter : CARACTERES.charAt(Math.floor(Math.random() * CARACTERES.length)),
  );
}

interface Propiedades {
  texto: string;
  clase?: string;
}

export function TextoDecodificado({ texto, clase }: Propiedades) {
  const visible = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();

  useAlEntrar(visible, () => {
    const elemento = visible.current;
    if (reducido || elemento === null) return;
    const inicio = performance.now();
    function pintar(ahora: number) {
      if (elemento === null) return;
      const avance = Math.min((ahora - inicio) / DURACION, 1);
      elemento.textContent = avance >= 1 ? texto : mezclar(texto, Math.floor(avance * texto.length));
      if (avance < 1) requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  });

  return (
    <span ref={visible} className={clase === undefined ? "decodificado" : `decodificado ${clase}`} aria-hidden="true">
      {texto}
    </span>
  );
}
