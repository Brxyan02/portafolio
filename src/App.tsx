import { AnimatePresence, LazyMotion } from "motion/react";
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Encabezado } from "./componentes/Encabezado.tsx";
import { Icono } from "./componentes/Icono.tsx";
import { Contacto } from "./componentes/Contacto.tsx";
import { Experiencia } from "./componentes/Experiencia.tsx";
import { Fondo } from "./componentes/Fondo.tsx";
import { Formacion } from "./componentes/Formacion.tsx";
import { Hackatones } from "./componentes/Hackatones.tsx";
import { IaAgentica } from "./componentes/IaAgentica.tsx";
import { Proyectos } from "./componentes/Proyectos.tsx";
import { SobreMi } from "./componentes/SobreMi.tsx";
import { Tecnologias } from "./componentes/Tecnologias.tsx";
import { PantallaEntrada } from "./componentes/PantallaEntrada.tsx";
import type { Entrada } from "./componentes/PantallaEntrada.tsx";
import { Portada } from "./componentes/Portada.tsx";
import { Terminal } from "./componentes/Terminal.tsx";
import { varianteActual } from "./diseno/variante.ts";
import { irASeccion } from "./utilidades/navegacion.ts";
import { Efectos } from "./efectos/Efectos.tsx";
import { RielProgreso } from "./diseno/RielProgreso.tsx";
import { persona } from "./datos/contenido.ts";
import { efecto } from "./utilidades/sonido.ts";
import { useMovimientoReducido } from "./utilidades/useMovimientoReducido.ts";
import { useSonidosDeInterfaz } from "./utilidades/useSonidosDeInterfaz.ts";

const Marquesina = lazy(() => import("./diseno/Marquesina.tsx"));
const CarrilHorizontal = lazy(() => import("./diseno/CarrilHorizontal.tsx"));

const cargarCaracteristicas = () => import("./utilidades/caracteristicasMotion.ts").then((modulo) => modulo.default);

function esCampoDeTexto(objetivo: EventTarget | null): boolean {
  return objetivo instanceof HTMLElement && (objetivo.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(objetivo.tagName));
}

function separador(texto: string, sentido: 1 | -1) {
  if (varianteActual() !== "b") return null;
  return (
    <Suspense fallback={null}>
      <Marquesina texto={texto} sentido={sentido} />
    </Suspense>
  );
}

export function App() {
  useSonidosDeInterfaz();
  const movimientoReducido = useMovimientoReducido();
  const [entrada, setEntrada] = useState<Entrada>("pendiente");
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [cubierta, setCubierta] = useState(true);
  const saltoPendiente = useRef<string | null>(null);
  const elementoPrevio = useRef<HTMLElement | null>(null);
  const huboPanel = useRef(false);
  const [desplazando, setDesplazando] = useState(false);
  const [enPortada, setEnPortada] = useState(true);
  const bloqueado = !movimientoReducido && entrada === "pendiente";
  const sinDesplazamiento = bloqueado || panelAbierto;

  const alEntrar = useCallback(() => {
    setEntrada("dentro");
  }, []);

  const alTerminar = useCallback(() => {
    setCubierta(false);
    document.getElementById("inicio")?.focus({ preventScroll: true });
  }, []);

  const abrirPanel = useCallback(() => {
    elementoPrevio.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    huboPanel.current = true;
    efecto("abrir");
    setPanelAbierto(true);
  }, []);

  const cerrarPanel = useCallback(() => {
    efecto("cerrar");
    setPanelAbierto(false);
  }, []);

  const alIr = useCallback(
    (id: string) => {
      if (panelAbierto) {
        saltoPendiente.current = id;
        setPanelAbierto(false);
        return;
      }
      irASeccion(id, movimientoReducido);
    },
    [panelAbierto, movimientoReducido],
  );

  useEffect(() => {
    document.documentElement.style.overflow = sinDesplazamiento ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sinDesplazamiento]);

  useEffect(() => {
    if (panelAbierto) return;
    const destino = saltoPendiente.current;
    if (destino !== null) {
      saltoPendiente.current = null;
      irASeccion(destino, movimientoReducido);
      huboPanel.current = false;
      return;
    }
    if (huboPanel.current) {
      huboPanel.current = false;
      elementoPrevio.current?.focus({ preventScroll: true });
    }
  }, [panelAbierto, movimientoReducido]);

  useEffect(() => {
    let temporizador = 0;
    let activo = false;
    function alDesplazar() {
      setEnPortada(window.scrollY < window.innerHeight * 0.5);
      if (!activo) {
        activo = true;
        setDesplazando(true);
      }
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(() => {
        activo = false;
        setDesplazando(false);
      }, 700);
    }
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      window.clearTimeout(temporizador);
    };
  }, []);

  useEffect(() => {
    if (bloqueado) return;
    function alPulsar(evento: KeyboardEvent) {
      const atajoCtrl = evento.key.toLowerCase() === "k" && (evento.ctrlKey || evento.metaKey);
      const atajoTilde = evento.key === "`" && !evento.ctrlKey && !evento.metaKey && !evento.altKey && !esCampoDeTexto(evento.target);
      if (!atajoCtrl && !atajoTilde) return;
      evento.preventDefault();
      if (panelAbierto) cerrarPanel();
      else abrirPanel();
    }
    document.addEventListener("keydown", alPulsar);
    return () => {
      document.removeEventListener("keydown", alPulsar);
    };
  }, [bloqueado, panelAbierto, abrirPanel, cerrarPanel]);

  return (
    <LazyMotion features={cargarCaracteristicas}>
      <Fondo />
      <Efectos />
      <div inert={sinDesplazamiento}>
        <Encabezado />
        <RielProgreso />
        <main id="contenido">
          <Portada entrada={entrada} alIr={alIr} alAbrirTerminal={abrirPanel} />
          <Proyectos />
          {separador("Desarrollo de software", 1)}
          <Experiencia />
          <IaAgentica />
          {separador("IA agéntica · DevOps · Pruebas", -1)}
          <Tecnologias />
          <Hackatones />
          {varianteActual() === "b" ? (
            <Suspense fallback={null}>
              <CarrilHorizontal />
            </Suspense>
          ) : null}
          <Formacion />
          {separador("Aprender · Construir · Entregar", 1)}
          <SobreMi />
          <Contacto />
        </main>
        <footer className="pie">
          <div className="contenedor">
            <p>{persona.nombre} · Arequipa, Perú</p>
          </div>
        </footer>
        {bloqueado ? null : (
          <button type="button" className="boton-flotante" data-atenuado={desplazando} data-en-portada={enPortada} aria-label="Terminal" aria-keyshortcuts="Control+K `" onClick={abrirPanel}>
            <Icono nombre="terminal" tamano={22} />
            <span className="etiqueta-flotante" aria-hidden="true">
              Terminal
            </span>
            <kbd className="tecla" aria-hidden="true">
              `
            </kbd>
          </button>
        )}
      </div>
      <AnimatePresence>{panelAbierto ? <Terminal key="terminal" alCerrar={cerrarPanel} alIr={alIr} /> : null}</AnimatePresence>
      {cubierta && !movimientoReducido ? <PantallaEntrada alEntrar={alEntrar} alTerminar={alTerminar} /> : null}
    </LazyMotion>
  );
}
