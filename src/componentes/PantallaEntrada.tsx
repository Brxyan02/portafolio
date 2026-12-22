import { m } from "motion/react";
import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { persona } from "../datos/contenido.ts";

export type Entrada = "pendiente" | "con-sonido" | "sin-sonido";

interface Propiedades {
  alElegir: (entrada: "con-sonido" | "sin-sonido") => void;
}

export function PantallaEntrada({ alElegir }: Propiedades) {
  const botonPrincipal = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    botonPrincipal.current?.focus();
  }, []);

  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Escape") alElegir("sin-sonido");
  }

  return (
    <m.div
      className="entrada"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-entrada"
      onKeyDown={alPulsarTecla}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <m.div className="entrada-contenido" exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <h2 id="titulo-entrada" className="entrada-titulo">
          {persona.nombre}
        </h2>
        <p className="entrada-texto">Portafolio de desarrollo de software e IA. Tiene una animación de 10 segundos con sonido.</p>
        <div className="entrada-acciones">
          <button
            ref={botonPrincipal}
            type="button"
            className="boton boton-principal"
            onClick={() => {
              alElegir("con-sonido");
            }}
          >
            Entrar con sonido
          </button>
          <button
            type="button"
            className="boton"
            onClick={() => {
              alElegir("sin-sonido");
            }}
          >
            Entrar sin sonido
          </button>
        </div>
      </m.div>
    </m.div>
  );
}
