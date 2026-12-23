import { m } from "motion/react";
import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { Icono } from "./Icono.tsx";
import { Consola } from "./Consola.tsx";

interface Propiedades {
  alCerrar: () => void;
  alIr: (id: string) => void;
}

const selectorEnfocables = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const curva = [0.22, 1, 0.36, 1] as const;

export function Terminal({ alCerrar, alIr }: Propiedades) {
  const movimientoReducido = useMovimientoReducido();
  const dialogo = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) dialogo.current?.focus();
  }, []);

  function alPulsarTecla(evento: KeyboardEvent<HTMLElement>) {
    if (evento.key === "Escape") {
      evento.stopPropagation();
      alCerrar();
      return;
    }
    if (evento.key !== "Tab" || dialogo.current === null) return;
    const enfocables = [...dialogo.current.querySelectorAll<HTMLElement>(selectorEnfocables)];
    const primero = enfocables.at(0);
    const ultimo = enfocables.at(-1);
    if (primero === undefined || ultimo === undefined) return;
    if (evento.shiftKey && (document.activeElement === primero || document.activeElement === dialogo.current)) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  return (
    <m.div
      className="telon"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: movimientoReducido ? 0 : 0.25 }}
      onClick={alCerrar}
    >
      <m.section
        ref={dialogo}
        className="panel-terminal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-terminal"
        tabIndex={-1}
        onKeyDown={alPulsarTecla}
        onClick={(evento) => {
          evento.stopPropagation();
        }}
        initial={movimientoReducido ? { opacity: 0 } : { y: "100%", opacity: 0.4 }}
        animate={{ y: 0, opacity: 1 }}
        exit={movimientoReducido ? { opacity: 0 } : { y: "100%", opacity: 0 }}
        transition={{ duration: movimientoReducido ? 0 : 0.42, ease: curva }}
      >
        <header className="terminal-barra">
          <h2 id="titulo-terminal" className="terminal-titulo">
            <Icono nombre="terminal" tamano={24} clase="icono-consola" />
            Terminal
          </h2>
          <p className="terminal-atajo" aria-hidden="true">
            Esc para cerrar
          </p>
          <button type="button" className="boton boton-cerrar" onClick={alCerrar}>
            <Icono nombre="cerrar" tamano={20} />
            Cerrar
          </button>
        </header>
        <Consola modo="completa" alIr={alIr} />
      </m.section>
    </m.div>
  );
}
