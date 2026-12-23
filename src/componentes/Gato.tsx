import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { efecto, iniciarAudio } from "../utilidades/sonido.ts";

const colores: ReadonlyMap<string, string> = new Map(Object.entries({
  o: "#4ade80",
  b: "#0c2417",
  v: "#16623a",
  t: "#5eead4",
  w: "#d6ffe6",
  p: "#03140c",
  r: "#f472b6",
}));

const orejaIzquierda = ["o...", "oo..", "otbo"];
const orejaDerecha = ["...o", "..oo", "obto"];

const cabeza = [
  ".oooooooooo.",
  "obbbbbbbbbbo",
  "obbbbbbbbbbo",
  "obbbbbbbbbbo",
  "obbbbbbbbbbo",
  "obbbbrrbbbbo",
  "obbbbbbbbbbo",
  ".oooooooooo.",
];

const ojos = ["bbwwbbwwbb", "bbwpbbwpbb"];

const cuerpo = [
  ".obbbbbbbbo.",
  "obbbbbbbbbbo",
  "obbvvbbvvbbo",
  "obbovbbvobbo",
  "obboobboobbo",
  "oooooooooooo",
];

const cola = ["..oo", "..bo", "..bo", ".obo", ".bo.", "obo.", "bo..", "oo.."];

const corazon = [".oo.oo.", "ooooooo", "ooooooo", ".ooooo.", "..ooo..", "...o..."];

interface Pixel {
  x: number;
  y: number;
  color: string;
}

function pixeles(mapa: readonly string[], origenX: number, origenY: number, paleta: ReadonlyMap<string, string> = colores): Pixel[] {
  return mapa.flatMap((fila, y) =>
    Array.from(fila).flatMap((letra, x) => {
      const color = paleta.get(letra);
      return color === undefined ? [] : [{ x: origenX + x, y: origenY + y, color }];
    }),
  );
}

function Capa({ lista }: { lista: readonly Pixel[] }) {
  return (
    <>
      {lista.map((pixel) => (
        <rect key={`${String(pixel.x)}-${String(pixel.y)}`} x={pixel.x} y={pixel.y} width={1} height={1} fill={pixel.color} />
      ))}
    </>
  );
}

const pixelesOjos = pixeles(ojos, 5, 7);
const pixelesCabeza = pixeles(cabeza, 4, 4);
const pixelesCuerpo = pixeles(cuerpo, 4, 12);
const pixelesCola = pixeles(cola, 16, 10);
const pixelesOrejaIzquierda = pixeles(orejaIzquierda, 4, 1);
const pixelesOrejaDerecha = pixeles(orejaDerecha, 12, 1);
const pixelesCorazon = pixeles(corazon, 0, 0, new Map([["o", "#f472b6"]]));

const ALCANCE = 420;
const SALTO = [
  { transform: "translateY(0)" },
  { transform: "translateY(-16px)", offset: 0.45 },
  { transform: "translateY(0)" },
];

export function Gato() {
  const contenedor = useRef<HTMLDivElement>(null);
  const cuerpoGato = useRef<HTMLDivElement>(null);
  const salto = useRef<Animation | null>(null);
  const [corazones, setCorazones] = useState<readonly number[]>([]);
  const siguiente = useRef(0);

  useEffect(() => {
    const elemento = contenedor.current;
    if (elemento === null) return;
    let cuadro = 0;
    let x = 0;
    let y = 0;
    function aplicar() {
      cuadro = 0;
      if (elemento === null) return;
      const caja = elemento.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (x - (caja.left + caja.width / 2)) / ALCANCE));
      const dy = Math.max(-1, Math.min(1, (y - (caja.top + caja.height / 2)) / ALCANCE));
      elemento.style.setProperty("--mx", dx.toFixed(3));
      elemento.style.setProperty("--my", dy.toFixed(3));
    }
    function alMover(evento: PointerEvent) {
      x = evento.clientX;
      y = evento.clientY;
      if (cuadro === 0) cuadro = window.requestAnimationFrame(aplicar);
    }
    window.addEventListener("pointermove", alMover, { passive: true });
    return () => {
      window.removeEventListener("pointermove", alMover);
      window.cancelAnimationFrame(cuadro);
    };
  }, []);

  function alPulsar() {
    iniciarAudio();
    efecto("maullido");
    salto.current?.cancel();
    salto.current = cuerpoGato.current?.animate(SALTO, { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }) ?? null;
    const id = siguiente.current;
    siguiente.current += 1;
    setCorazones((anteriores) => [...anteriores.slice(-3), id]);
  }

  function evitarFoco(evento: MouseEvent<HTMLDivElement>) {
    evento.preventDefault();
  }

  return (
    <div ref={contenedor} className="gato" aria-hidden="true" data-sin-sonido="" onMouseDown={evitarFoco} onClick={alPulsar}>
      <div ref={cuerpoGato} className="gato-cuerpo">
        <svg viewBox="0 0 20 18" shapeRendering="crispEdges" className="gato-svg" focusable="false">
          <g className="gato-cola">
            <Capa lista={pixelesCola} />
          </g>
          <Capa lista={pixelesCuerpo} />
          <g className="gato-cabeza">
            <g className="gato-oreja gato-oreja-izquierda">
              <Capa lista={pixelesOrejaIzquierda} />
            </g>
            <g className="gato-oreja gato-oreja-derecha">
              <Capa lista={pixelesOrejaDerecha} />
            </g>
            <Capa lista={pixelesCabeza} />
            <g className="gato-mirada">
              <g className="gato-ojos">
                <Capa lista={pixelesOjos} />
              </g>
            </g>
          </g>
        </svg>
      </div>
      {corazones.map((id) => (
        <svg
          key={id}
          viewBox="0 0 7 6"
          shapeRendering="crispEdges"
          className="gato-corazon"
          onAnimationEnd={() => {
            setCorazones((anteriores) => anteriores.filter((otro) => otro !== id));
          }}
        >
          <Capa lista={pixelesCorazon} />
        </svg>
      ))}
    </div>
  );
}
