import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { Captura } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { Icono } from "./Icono.tsx";
import "./pantallaCompleta.css";

export interface NavegacionPantalla {
  capturas: readonly Captura[];
  indice: number;
  irA: (destino: number) => void;
}

interface Propiedades {
  titulo: string;
  leyenda: string;
  alCerrar: () => void;
  navegacion?: NavegacionPantalla;
  children: ReactNode;
}

function bloquearDesplazamiento() {
  const raiz = document.documentElement;
  const anterior = raiz.style.overflow;
  raiz.style.overflow = "hidden";
  return () => {
    raiz.style.overflow = anterior;
  };
}

export function PantallaCompleta({ titulo, leyenda, alCerrar, navegacion, children }: Propiedades) {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    const previo = document.activeElement;
    if (elemento !== null && !elemento.open) elemento.showModal();
    const soltar = bloquearDesplazamiento();
    return () => {
      soltar();
      if (previo instanceof HTMLElement && previo.isConnected) previo.focus({ preventScroll: true });
    };
  }, []);

  function alPulsar(evento: KeyboardEvent<HTMLDialogElement>) {
    evento.stopPropagation();
    if (evento.key === "Tab") {
      const enfocables = [...evento.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled])")];
      const primero = enfocables.at(0);
      const ultimo = enfocables.at(-1);
      if (primero === undefined || ultimo === undefined) return;
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
      return;
    }
    if (navegacion === undefined) return;
    if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      navegacion.irA(navegacion.indice - 1);
    } else if (evento.key === "ArrowRight") {
      evento.preventDefault();
      navegacion.irA(navegacion.indice + 1);
    }
  }

  return (
    <dialog
      ref={dialogo}
      className="pantalla-completa"
      aria-label={`${titulo} en pantalla completa`}
      onKeyDown={alPulsar}
      onCancel={(evento) => {
        evento.preventDefault();
        alCerrar();
      }}
    >
      <header className="pc-cabecera">
        <p className="pc-titulo">{titulo}</p>
        <button type="button" className="pc-cerrar" aria-label="Cerrar pantalla completa" onClick={alCerrar}>
          <Icono nombre="cerrar" tamano={20} />
          <span>Cerrar</span>
        </button>
      </header>
      <div className="pc-escena">{children}</div>
      <p className="pc-leyenda" aria-live="polite">
        {leyenda}
      </p>
      {navegacion !== undefined && navegacion.capturas.length > 1 ? (
        <div className="pc-controles">
          <button
            type="button"
            className="pc-flecha"
            aria-label="Captura anterior"
            onClick={() => {
              navegacion.irA(navegacion.indice - 1);
            }}
          >
            ←
          </button>
          <ul className="pc-miniaturas">
            {navegacion.capturas.map((captura, posicion) => (
              <li key={captura.src}>
                <button
                  type="button"
                  className="pc-miniatura"
                  aria-label={`Ver captura ${String(posicion + 1)} de ${String(navegacion.capturas.length)}`}
                  aria-current={posicion === navegacion.indice}
                  onClick={() => {
                    navegacion.irA(posicion);
                  }}
                >
                  <img src={rutaPublica(captura.src)} alt="" width={captura.ancho} height={captura.alto} decoding="async" />
                  {captura.video === undefined ? null : <span className="galeria-play" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="pc-flecha"
            aria-label="Captura siguiente"
            onClick={() => {
              navegacion.irA(navegacion.indice + 1);
            }}
          >
            →
          </button>
        </div>
      ) : null}
    </dialog>
  );
}
