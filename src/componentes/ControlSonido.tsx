import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { opcionesAmbiente, opcionesMusica } from "../sonido/catalogo.ts";
import { alternarCapa, elegirPista } from "../utilidades/sonido.ts";
import { useCapasAmbientales, usePistaElegida } from "../utilidades/useSonidoActivado.ts";
import { Icono } from "./Icono.tsx";

interface Propiedades {
  sonidoActivo: boolean;
  alAlternar: () => void;
}

const selectorItems = '[role="menuitemcheckbox"], [role="menuitemradio"]';

export function ControlSonido({ sonidoActivo, alAlternar }: Propiedades) {
  const [abierto, setAbierto] = useState(false);
  const pista = usePistaElegida();
  const capas = useCapasAmbientales();
  const contenedor = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const botonMusica = useRef<HTMLButtonElement>(null);
  const idMenu = useId();

  useEffect(() => {
    if (!abierto) return;
    const items = menu.current?.querySelectorAll<HTMLElement>(selectorItems);
    const marcado = menu.current?.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]');
    (marcado ?? items?.item(0))?.focus();
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return;
    function alPulsarFuera(evento: PointerEvent) {
      if (evento.target instanceof Node && contenedor.current?.contains(evento.target) !== true) setAbierto(false);
    }
    document.addEventListener("pointerdown", alPulsarFuera);
    return () => {
      document.removeEventListener("pointerdown", alPulsarFuera);
    };
  }, [abierto]);

  function cerrar(devolverFoco: boolean) {
    setAbierto(false);
    if (devolverFoco) botonMusica.current?.focus();
  }

  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (!abierto) return;
    if (evento.key === "Escape") {
      evento.stopPropagation();
      evento.preventDefault();
      cerrar(true);
      return;
    }
    const items = [...(menu.current?.querySelectorAll<HTMLElement>(selectorItems) ?? [])];
    const actual = items.indexOf(document.activeElement as HTMLElement);
    if (evento.key === "Tab") {
      setAbierto(false);
      return;
    }
    const destino = new Map<string, number>([
      ["ArrowDown", (actual + 1) % items.length],
      ["ArrowUp", (actual - 1 + items.length) % items.length],
      ["Home", 0],
      ["End", items.length - 1],
    ]).get(evento.key);
    if (destino === undefined || items.length === 0) return;
    evento.preventDefault();
    items.at(destino)?.focus();
  }

  function alPerderFoco(evento: FocusEvent<HTMLDivElement>) {
    if (evento.relatedTarget instanceof Node && !evento.currentTarget.contains(evento.relatedTarget)) setAbierto(false);
  }

  return (
    <div ref={contenedor} className="control-sonido" onKeyDown={alPulsarTecla} onBlur={alPerderFoco}>
      <button type="button" className="boton-sonido" aria-pressed={sonidoActivo} onClick={alAlternar}>
        <Icono nombre={sonidoActivo ? "volumen" : "silencio"} tamano={20} />
        {sonidoActivo ? "Silenciar" : "Activar sonido"}
      </button>
      <button
        ref={botonMusica}
        type="button"
        className="boton-sonido boton-musica"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        aria-label="Elegir música"
        onClick={() => {
          setAbierto((anterior) => !anterior);
        }}
      >
        <Icono nombre="nota" tamano={20} />
      </button>
      {abierto ? (
        <div ref={menu} id={idMenu} role="menu" aria-label="Música" className="menu-musica">
          <button type="button" role="menuitemcheckbox" aria-checked={sonidoActivo} tabIndex={-1} className="menu-musica-item" onClick={alAlternar}>
            <Icono nombre={sonidoActivo ? "volumen" : "silencio"} tamano={18} />
            Sonido
          </button>
          <div role="separator" className="menu-musica-separador" />
          {opcionesMusica.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              role="menuitemradio"
              aria-checked={pista === opcion.id}
              tabIndex={-1}
              className="menu-musica-item"
              onClick={() => {
                elegirPista(opcion.id);
              }}
            >
              <span className="menu-musica-marca" aria-hidden="true" />
              {opcion.etiqueta}
            </button>
          ))}
          <div role="separator" className="menu-musica-separador" />
          {opcionesAmbiente.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              role="menuitemcheckbox"
              aria-checked={capas.has(opcion.id)}
              tabIndex={-1}
              className="menu-musica-item"
              onClick={() => {
                alternarCapa(opcion.id);
              }}
            >
              <span className="menu-musica-marca menu-musica-marca-cuadrada" aria-hidden="true" />
              {opcion.etiqueta}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
