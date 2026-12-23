import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { apellidos, nombres } from "../utilidades/nombrePartes.ts";
import { efecto, iniciarAudio, precargarSonido } from "../utilidades/sonido.ts";
import { Gato } from "./Gato.tsx";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";

export type Entrada = "pendiente" | "dentro";

type Fase = "espera" | "apertura" | "fundido";

interface Propiedades {
  alEntrar: () => void;
  alTerminar: () => void;
}

const datos: readonly { icono: NombreIcono; texto: string }[] = [
  { icono: "ubicacion", texto: "Arequipa, Perú" },
  { icono: "codigo", texto: "Desarrollo de software e IA" },
];

const DURACION_APERTURA = 1800;
const LIMITE_APERTURA = 2600;
const DURACION_FUNDIDO = 320;

function Fondo() {
  return (
    <>
      <div className="entrada-fondo" />
      <div className="entrada-adorno">
        <span className="destello-fondo destello-a" />
        <span className="destello-fondo destello-b" />
        <p className="entrada-lateral entrada-lateral-izquierda">Portafolio</p>
        <p className="entrada-lateral entrada-lateral-derecha">Arequipa · Perú</p>
      </div>
    </>
  );
}

export function PantallaEntrada({ alEntrar, alTerminar }: Propiedades) {
  const [fase, setFase] = useState<Fase>("espera");
  const botonPrincipal = useRef<HTMLButtonElement>(null);
  const iniciado = useRef(false);
  const terminado = useRef(false);
  const temporizadores = useRef<number[]>([]);

  function programar(accion: () => void, espera: number) {
    temporizadores.current.push(window.setTimeout(accion, espera));
  }

  function limpiar() {
    for (const temporizador of temporizadores.current) window.clearTimeout(temporizador);
    temporizadores.current = [];
  }

  function terminar() {
    if (terminado.current) return;
    terminado.current = true;
    limpiar();
    alTerminar();
  }

  useEffect(() => {
    botonPrincipal.current?.focus();
    precargarSonido();
    const pendientes = temporizadores;
    return () => {
      for (const temporizador of pendientes.current) window.clearTimeout(temporizador);
    };
  }, []);

  function abrir() {
    if (iniciado.current) return;
    iniciado.current = true;
    iniciarAudio();
    efecto("entrar");
    alEntrar();
    setFase("apertura");
    programar(terminar, DURACION_APERTURA);
    programar(terminar, LIMITE_APERTURA);
  }

  function desvanecer() {
    if (fase === "fundido") return;
    if (!iniciado.current) {
      iniciado.current = true;
      alEntrar();
    }
    limpiar();
    setFase("fundido");
    programar(terminar, DURACION_FUNDIDO);
  }

  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Escape") desvanecer();
  }

  return (
    <div className="entrada" role="dialog" aria-modal="true" aria-labelledby="titulo-entrada" data-fase={fase} onKeyDown={alPulsarTecla}>
      <div className="entrada-puertas" aria-hidden="true">
        <div className="puerta puerta-izquierda">
          <Fondo />
        </div>
        <div className="puerta puerta-derecha">
          <Fondo />
        </div>
      </div>
      <div className="entrada-capa">
        <div className="entrada-escena">
          <Gato />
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
                <h2 id="titulo-entrada" className="entrada-titulo">
                  <span className="entrada-nombres">{nombres}</span> <span className="entrada-apellidos">{apellidos}</span>
                </h2>
              </div>
              <div className="entrada-bienvenida">
                <p className="entrada-texto">Bienvenido. Pulsa Entrar para ver la presentación; después puedes recorrer las secciones o usar la terminal.</p>
                <div className="entrada-acciones">
                  <button ref={botonPrincipal} type="button" data-sin-sonido="" className="boton boton-principal boton-entrar" onClick={abrir}>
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
      <div className="entrada-efectos" aria-hidden="true">
        <span className="entrada-niebla entrada-niebla-a" />
        <span className="entrada-niebla entrada-niebla-b" />
        <span className="entrada-linea" />
        <span className="entrada-resplandor" />
      </div>
    </div>
  );
}
