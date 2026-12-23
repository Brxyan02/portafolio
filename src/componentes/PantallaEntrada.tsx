import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, Ref } from "react";
import { cristalesApaisado, cristalesVertical } from "../datos/cristales.ts";
import type { Cristal, Vertice } from "../datos/cristales.ts";
import { apellidos, nombres } from "../utilidades/nombrePartes.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";

export type Entrada = "pendiente" | "dentro";

type Fase = "espera" | "temblor" | "rotura" | "fundido";

interface Propiedades {
  alEntrar: () => void;
  alTerminar: () => void;
}

interface Punto {
  x: number;
  y: number;
}

interface Trayectoria {
  id: number;
  cristal: Cristal;
  tx: number;
  ty: number;
  giro: number;
  duracion: number;
  retraso: number;
}

const datos: readonly { icono: NombreIcono; texto: string }[] = [
  { icono: "ubicacion", texto: "Arequipa, Perú" },
  { icono: "codigo", texto: "Desarrollo de software e IA" },
];

const grietas = Array.from({ length: 14 }, (_, indice) => ({
  angulo: Math.round(indice * (360 / 14) + variacion(indice + 5) * 16 - 8),
  largo: Math.round(16 + variacion(indice + 30) * 34),
  retraso: Math.round(variacion(indice + 60) * 90),
}));

const DURACION_TEMBLOR = 110;
const DURACION_FUNDIDO = 520;
const LIMITE_ROTURA = 1900;

function poligono(vertices: readonly Vertice[]): string {
  return `polygon(${vertices.map(([x, y]) => `${String(x)}% ${String(y)}%`).join(", ")})`;
}

function variacion(indice: number): number {
  const valor = Math.sin((indice + 1) * 12.9898) * 43758.5453;
  return valor - Math.floor(valor);
}

function crearTrayectorias(impacto: Punto, ancho: number, alto: number): Trayectoria[] {
  const malla = ancho >= alto ? cristalesApaisado : cristalesVertical;
  const diagonal = Math.hypot(ancho, alto);
  const medidas = malla.map((cristal) => {
    const dx = (cristal.centro[0] * ancho) / 100 - impacto.x;
    const dy = (cristal.centro[1] * alto) / 100 - impacto.y;
    return { cristal, dx, dy, distancia: Math.hypot(dx, dy) };
  });
  const mayor = Math.max(...medidas.map((medida) => medida.distancia), 1);
  return medidas.map(({ cristal, dx, dy, distancia }, indice) => {
    const largo = Math.max(distancia, 1);
    const cercania = 1 - distancia / mayor;
    const alcance = diagonal * (0.12 + 0.3 * cercania + 0.14 * variacion(indice));
    const sentido = dx >= 0 ? 1 : -1;
    return {
      id: indice,
      cristal,
      tx: Math.round((dx / largo) * alcance),
      ty: Math.round((dy / largo) * alcance + alto * (0.22 + 0.4 * variacion(indice + 40))),
      giro: Math.round(sentido * (25 + 135 * variacion(indice + 80))),
      duracion: Math.round(500 + 500 * variacion(indice + 120)),
      retraso: Math.round((distancia / mayor) * 220),
    };
  });
}

interface PropiedadesCapa {
  clon?: boolean;
  botonRef?: Ref<HTMLButtonElement>;
  alPulsar?: (evento: MouseEvent<HTMLButtonElement>) => void;
}

function Capa({ clon = false, botonRef, alPulsar }: PropiedadesCapa) {
  return (
    <div className={clon ? "entrada-capa entrada-clon" : "entrada-capa"}>
      <div className="entrada-fondo" aria-hidden="true" />
      <div className="entrada-adorno" aria-hidden="true">
        <span className="destello-fondo destello-a" />
        <span className="destello-fondo destello-b" />
        <p className="entrada-lateral entrada-lateral-izquierda">Portafolio</p>
        <p className="entrada-lateral entrada-lateral-derecha">Arequipa · Perú</p>
      </div>
      <div className="entrada-escena">
        <div className="entrada-visor" aria-hidden="true">
          <span className="esquina esquina-a" />
          <span className="esquina esquina-b" />
          <span className="esquina esquina-c" />
          <span className="esquina esquina-d" />
        </div>
        <div className="entrada-contenido">
          <div className="entrada-zonas">
            <div className="entrada-nombre">
              <p className="etiqueta">Portafolio profesional</p>
              <h2 id={clon ? undefined : "titulo-entrada"} className="entrada-titulo">
                <span className="entrada-nombres">{nombres}</span> <span className="entrada-apellidos">{apellidos}</span>
              </h2>
            </div>
            <div className="entrada-bienvenida">
              <p className="entrada-texto">Bienvenido. Pulsa Entrar para ver la presentación; después puedes recorrer las secciones o usar la terminal.</p>
              <div className="entrada-acciones">
                <button ref={botonRef} type="button" tabIndex={clon ? -1 : undefined} className="boton boton-principal boton-entrar" onClick={alPulsar}>
                  Entrar
                  <Icono nombre="flechaDerecha" tamano={24} clase="icono-entrar" />
                </button>
              </div>
            </div>
          </div>
          <ul className="entrada-datos">
            {datos.map((dato) => (
              <li key={dato.texto}>
                <Icono nombre={dato.icono} tamano={22} />
                <span>{dato.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function PantallaEntrada({ alEntrar, alTerminar }: Propiedades) {
  const [fase, setFase] = useState<Fase>("espera");
  const [fragmentos, setFragmentos] = useState<readonly Trayectoria[]>([]);
  const [impacto, setImpacto] = useState<Punto | null>(null);
  const botonPrincipal = useRef<HTMLButtonElement>(null);
  const iniciado = useRef(false);
  const terminado = useRef(false);
  const temporizadores = useRef<number[]>([]);

  function programar(accion: () => void, espera: number) {
    temporizadores.current.push(window.setTimeout(accion, espera));
  }

  function terminar() {
    if (terminado.current) return;
    terminado.current = true;
    alTerminar();
  }

  useEffect(() => {
    botonPrincipal.current?.focus();
    const pendientes = temporizadores.current;
    return () => {
      for (const temporizador of pendientes) window.clearTimeout(temporizador);
    };
  }, []);

  useEffect(() => {
    if (fase !== "rotura" || fragmentos.length > 0) return;
    if (terminado.current) return;
    terminado.current = true;
    alTerminar();
  }, [fase, fragmentos, alTerminar]);

  function romper(evento: MouseEvent<HTMLButtonElement>) {
    if (iniciado.current) return;
    iniciado.current = true;
    alEntrar();
    const boton = evento.currentTarget.getBoundingClientRect();
    const punto: Punto =
      evento.detail > 0 ? { x: evento.clientX, y: evento.clientY } : { x: boton.left + boton.width / 2, y: boton.top + boton.height / 2 };
    setImpacto(punto);
    setFragmentos(crearTrayectorias(punto, window.innerWidth, window.innerHeight));
    setFase("temblor");
    programar(() => {
      setFase("rotura");
    }, DURACION_TEMBLOR);
    programar(terminar, LIMITE_ROTURA);
  }

  function desvanecer() {
    if (iniciado.current) return;
    iniciado.current = true;
    alEntrar();
    setFase("fundido");
    programar(terminar, DURACION_FUNDIDO);
  }

  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Escape") desvanecer();
  }

  return (
    <div className="entrada" role="dialog" aria-modal="true" aria-labelledby="titulo-entrada" data-fase={fase} onKeyDown={alPulsarTecla}>
      <Capa botonRef={botonPrincipal} alPulsar={romper} />
      {impacto === null ? null : (
        <div className="rotura" aria-hidden="true" inert>
          {fragmentos.map((fragmento) => {
            const [x, y, ancho, alto] = fragmento.cristal.caja;
            const estilo = {
              left: `${String(x)}%`,
              top: `${String(y)}%`,
              width: `${String(ancho)}%`,
              height: `${String(alto)}%`,
              clipPath: poligono(fragmento.cristal.puntos),
              transformOrigin: `${String(fragmento.cristal.origen[0])}% ${String(fragmento.cristal.origen[1])}%`,
              "--tx": `${String(fragmento.tx)}px`,
              "--ty": `${String(fragmento.ty)}px`,
              "--giro": `${String(fragmento.giro)}deg`,
              animationDuration: `${String(fragmento.duracion)}ms`,
              animationDelay: `${String(fragmento.retraso)}ms`,
            } as CSSProperties;
            const posicion = {
              left: `calc(${String(-x)} * 1cqw)`,
              top: `calc(${String(-y)} * 1cqh)`,
            } satisfies CSSProperties;
            return (
              <div
                key={fragmento.id}
                className="cristal"
                style={estilo}
                onAnimationEnd={() => {
                  setFragmentos((anteriores) => anteriores.filter((otro) => otro.id !== fragmento.id));
                }}
              >
                <div className="cristal-vidrio" style={{ clipPath: poligono(fragmento.cristal.interior) }}>
                  <div className="cristal-contenido" style={posicion}>
                    <Capa clon />
                  </div>
                </div>
              </div>
            );
          })}
          {fase === "rotura" ? (
            <div className="impacto" style={{ left: impacto.x, top: impacto.y }}>
              <span className="entrada-destello" />
              <span className="impacto-onda" />
              <span className="impacto-onda impacto-onda-tardia" />
              {grietas.map((grieta) => (
                <span
                  key={grieta.angulo}
                  className="grieta"
                  style={{ "--angulo": `${String(grieta.angulo)}deg`, "--largo": `${String(grieta.largo)}vmax`, animationDelay: `${String(grieta.retraso)}ms` } as CSSProperties}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
