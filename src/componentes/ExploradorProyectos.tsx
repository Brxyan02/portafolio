import { AnimatePresence, m } from "motion/react";
import { Fragment, Suspense, lazy, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { enlacesDeProyecto, etiquetasEstado, proyectos } from "../datos/contenido.ts";
import type { Proyecto, VideoProyecto } from "../datos/contenido.ts";
import { resumenesProyectos } from "../datos/resumenProyectos.ts";
import {
  ESPERA_REANUDACION_MS,
  avanzarProgreso,
  crearReanudador,
  desplazamientoParallax,
  direccionDeCambio,
  hashDeProyecto,
  idDesdeHash,
  indiceDeNumero,
  indiceTrasTecla,
  rotacionActiva,
  siguienteAutomatico,
  valorContado,
} from "../utilidades/exploradorProyectos.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { GaleriaCapturas } from "./GaleriaCapturas.tsx";
import { VisorVideo } from "./VisorVideo.tsx";
import { Icono } from "./Icono.tsx";
import { Fichas } from "./secciones.tsx";
import { Texto } from "./Texto.tsx";
import { TextoDecodificado } from "./TextoDecodificado.tsx";
import "./explorador.css";

const Ilustracion = lazy(() => import("./Ilustraciones.tsx").then((modulo) => ({ default: modulo.Ilustracion })));

const ids = proyectos.map((proyecto) => proyecto.id);
const DESPLAZAMIENTO_ESCENA = 36;

const variantes = {
  entrar: (direccion: number) => ({ x: direccion * DESPLAZAMIENTO_ESCENA, opacity: 0 }),
  centro: { x: 0, opacity: 1 },
  salir: (direccion: number) => ({ x: direccion * -DESPLAZAMIENTO_ESCENA, opacity: 0 }),
};

const variantesReducidas = {
  entrar: { opacity: 1 },
  centro: { opacity: 1 },
  salir: { opacity: 0 },
};

function indiceInicial(): number {
  const id = idDesdeHash(window.location.hash, ids);
  return id === null ? 0 : Math.max(ids.indexOf(id), 0);
}

function precargar(proyecto: Proyecto) {
  const captura = proyecto.capturas.at(0);
  if (captura === undefined) return;
  const imagen = new Image();
  imagen.src = rutaPublica(captura.src);
}

function CifraContada({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  const reducido = useMovimientoReducido();
  const [mostrado, setMostrado] = useState(reducido ? valor : 0);

  useEffect(() => {
    if (reducido) return;
    let cuadro = 0;
    const inicio = performance.now();
    function pintar(ahora: number) {
      const avance = Math.min((ahora - inicio) / 1000, 1);
      setMostrado(valorContado(avance, valor));
      if (avance < 1) cuadro = requestAnimationFrame(pintar);
    }
    cuadro = requestAnimationFrame(pintar);
    return () => {
      cancelAnimationFrame(cuadro);
    };
  }, [reducido, valor]);

  return (
    <p className="escena-cifra">
      <span className="escena-cifra-valor" aria-hidden="true">
        {reducido ? valor : mostrado}
      </span>
      <span className="solo-lectores">{valor} </span>
      {etiqueta}
    </p>
  );
}

function Visual({ proyecto, reducido }: { proyecto: Proyecto; reducido: boolean }) {
  const interior = useRef<HTMLDivElement>(null);

  function mover(evento: PointerEvent<HTMLDivElement>) {
    const elemento = interior.current;
    if (reducido || elemento === null || evento.pointerType !== "mouse") return;
    const caja = evento.currentTarget.getBoundingClientRect();
    const x = desplazamientoParallax(evento.clientX - caja.left, caja.width);
    const y = desplazamientoParallax(evento.clientY - caja.top, caja.height);
    elemento.style.transform = `translate3d(${String(x)}px, ${String(y)}px, 0)`;
  }

  function soltar() {
    if (interior.current !== null) interior.current.style.transform = "";
  }

  return (
    <div className="escena-visual" onPointerMove={mover} onPointerLeave={soltar}>
      <div ref={interior} className="escena-visual-interior">
        {proyecto.capturas.length > 0 ? (
          <GaleriaCapturas proyecto={proyecto.nombre} capturas={proyecto.capturas} />
        ) : proyecto.ilustracion === undefined ? null : (
          <Suspense fallback={null}>
            <Ilustracion id={proyecto.ilustracion} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

function BotonVideo({ video, alAbrir }: { video: VideoProyecto; alAbrir: () => void }) {
  return (
    <li>
      <button type="button" className="boton boton-video" onClick={alAbrir}>
        {video.etiqueta}
      </button>
    </li>
  );
}

function Escena({ proyecto, reducido }: { proyecto: Proyecto; reducido: boolean }) {
  const resumen = resumenesProyectos[proyecto.id];
  const enlaces = enlacesDeProyecto(proyecto);
  const [videoAbierto, setVideoAbierto] = useState(false);
  const posicionVideo = proyecto.videoAntesDelRepositorio === true ? enlaces.findIndex((enlace) => enlace.url === proyecto.repositorio) : enlaces.length;
  const lineas =
    resumen === undefined
      ? []
      : [
          { clave: "problema", icono: "ayuda", etiqueta: "Problema", texto: resumen.problema },
          { clave: "solucion", icono: "chispa", etiqueta: "Solución", texto: resumen.solucion },
          { clave: "resultado", icono: "prueba", etiqueta: resumen.etiquetaResultado, texto: resumen.resultado },
        ] as const;

  return (
    <>
      <Visual proyecto={proyecto} reducido={reducido} />
      <div className="escena-panel">
        <header className="escena-cabecera">
          <h3 className="escena-nombre">
            <span className="solo-lectores">{proyecto.nombre}</span>
            <TextoDecodificado texto={proyecto.nombre} />
          </h3>
          <p className="estado" data-estado={proyecto.estado}>
            <span className="estado-punto" aria-hidden="true" />
            {proyecto.detalleEstado ?? etiquetasEstado[proyecto.estado]}
          </p>
        </header>
        <p className="escena-eslogan">{proyecto.eslogan}</p>
        <ul className="escena-lineas">
          {lineas.map((linea, posicion) => (
            <li key={linea.clave} className="escena-linea" style={{ animationDelay: `${String(posicion * 70 + 120)}ms` }}>
              <Icono nombre={linea.icono} tamano={18} clase="escena-linea-icono" />
              <span className="escena-linea-etiqueta">{linea.etiqueta}</span>
              <span className="escena-linea-texto">
                <Texto valor={linea.texto} />
              </span>
            </li>
          ))}
        </ul>
        {resumen?.cifra === undefined ? null : <CifraContada valor={resumen.cifra.valor} etiqueta={resumen.cifra.etiqueta} />}
        {proyecto.tecnologias.length > 0 ? <Fichas elementos={proyecto.tecnologias} /> : null}
        {enlaces.length > 0 || proyecto.video !== undefined ? (
          <ul className="acciones acciones-proyecto">
            {enlaces.map((enlace, indice) => (
              <Fragment key={enlace.url}>
                {proyecto.video !== undefined && indice === posicionVideo ? <BotonVideo video={proyecto.video} alAbrir={() => { setVideoAbierto(true); }} /> : null}
                <li>
                  <EnlaceExterno url={enlace.url} clase={indice === 0 && (proyecto.demo !== undefined || proyecto.apk !== undefined) ? "boton boton-principal" : "boton"}>
                    {enlace.etiqueta}
                  </EnlaceExterno>
                </li>
              </Fragment>
            ))}
            {proyecto.video !== undefined && posicionVideo >= enlaces.length ? <BotonVideo video={proyecto.video} alAbrir={() => { setVideoAbierto(true); }} /> : null}
          </ul>
        ) : null}
        {proyecto.notaApk === undefined ? null : <p className="nota-proyecto">{proyecto.notaApk}</p>}
        {videoAbierto && proyecto.video !== undefined ? (
          <VisorVideo
            video={proyecto.video}
            alCerrar={() => {
              setVideoAbierto(false);
            }}
          />
        ) : null}
        <details className="escena-detalles">
          <summary>
            <span>Ver detalles</span>
            <Icono nombre="flechaDerecha" tamano={16} clase="escena-detalles-flecha" />
          </summary>
          <div className="escena-detalles-cuerpo">
            <div>
              <h4 className="etiqueta-bloque">Problema que resuelve</h4>
              <p>{proyecto.problema}</p>
            </div>
            <div>
              <h4 className="etiqueta-bloque">Qué hace</h4>
              <ul className="lista-logros">
                {proyecto.queHace.map((punto) => (
                  <li key={punto}>{punto}</li>
                ))}
              </ul>
            </div>
            {proyecto.rol === undefined ? null : (
              <p>
                <strong className="texto-fuerte">Mi rol:</strong> {proyecto.rol}
              </p>
            )}
            {proyecto.notaDemo === undefined ? null : <p className="nota-proyecto">{proyecto.notaDemo}</p>}
            {proyecto.nota === undefined ? null : <p className="nota-proyecto">{proyecto.nota}</p>}
          </div>
        </details>
      </div>
    </>
  );
}

export function ExploradorProyectos() {
  const reducido = useMovimientoReducido();
  const [indice, setIndice] = useState(indiceInicial);
  const [direccion, setDireccion] = useState<1 | -1>(1);
  const [pausaPermanente, setPausaPermanente] = useState(false);
  const [interaccionReciente, setInteraccionReciente] = useState(false);
  const [punteroEnEscenario, setPunteroEnEscenario] = useState(false);
  const [focoEnEscenario, setFocoEnEscenario] = useState(false);
  const [enPantalla, setEnPantalla] = useState(false);
  const [pestanaVisible, setPestanaVisible] = useState(true);
  const indiceActual = useRef(indice);
  const progreso = useRef(0);
  const barra = useRef<HTMLSpanElement>(null);
  const [reanudador] = useState(() => crearReanudador(ESPERA_REANUDACION_MS, setInteraccionReciente));
  const contenedor = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const total = proyectos.length;
  const actual = proyectos.at(indice);
  const activa = rotacionActiva({ movimientoReducido: reducido, pausaPermanente, interaccionReciente, punteroEnEscenario, focoEnEscenario, enPantalla, pestanaVisible });

  function pintarProgreso(valor: number) {
    progreso.current = valor;
    if (barra.current !== null) barra.current.style.transform = `scaleX(${String(valor)})`;
  }

  function registrarInteraccion() {
    pintarProgreso(0);
    reanudador.registrar();
  }

  function cambiarA(destino: number, escribirHash: boolean) {
    if (destino !== indiceActual.current) setDireccion(direccionDeCambio(indiceActual.current, destino));
    indiceActual.current = destino;
    setIndice(destino);
    pintarProgreso(0);
    const id = ids.at(destino);
    if (escribirHash && id !== undefined) window.history.replaceState(null, "", hashDeProyecto(id));
  }

  function elegirPorUsuario(destino: number, moverFoco: boolean) {
    registrarInteraccion();
    cambiarA(destino, true);
    if (moverFoco) pestanas.current.at(destino)?.focus();
  }

  useEffect(() => {
    return () => {
      reanudador.cancelar();
    };
  }, [reanudador]);

  useEffect(() => {
    if (!activa) return;
    let cuadro = 0;
    let anterior: number | null = null;
    function paso(ahora: number) {
      const nuevo = avanzarProgreso(progreso.current, anterior === null ? 0 : ahora - anterior, true);
      anterior = ahora;
      pintarProgreso(nuevo);
      if (nuevo >= 1) {
        cambiarA(siguienteAutomatico(indiceActual.current, total), false);
      }
      cuadro = requestAnimationFrame(paso);
    }
    cuadro = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(cuadro);
    };
  }, [activa, total]);

  useEffect(() => {
    function alCambiarHash() {
      const id = idDesdeHash(window.location.hash, ids);
      if (id === null) return;
      registrarInteraccion();
      cambiarA(ids.indexOf(id), false);
      if (window.location.hash.startsWith("#proyecto-")) {
        document.getElementById("proyectos")?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
      }
    }
    alCambiarHash();
    window.addEventListener("hashchange", alCambiarHash);
    return () => {
      window.removeEventListener("hashchange", alCambiarHash);
    };
  }, [reducido]);

  useEffect(() => {
    const zona = contenedor.current;
    if (zona === null) return;
    const observador = new IntersectionObserver((registros) => {
      setEnPantalla(registros.some((registro) => registro.isIntersecting));
    });
    observador.observe(zona);
    function alCambiarVisibilidad() {
      setPestanaVisible(!document.hidden);
    }
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    };
  }, []);

  useEffect(() => {
    const contenedorLista = lista.current;
    const pestana = pestanas.current.at(indice);
    if (contenedorLista === null || pestana === null || pestana === undefined) return;
    if (contenedorLista.scrollWidth <= contenedorLista.clientWidth) return;
    const izquierda = pestana.offsetLeft - (contenedorLista.clientWidth - pestana.offsetWidth) / 2;
    contenedorLista.scrollTo({ left: Math.max(izquierda, 0), behavior: reducido ? "auto" : "smooth" });
  }, [indice, reducido]);

  function alPulsarLista(evento: KeyboardEvent<HTMLDivElement>) {
    const destino = indiceTrasTecla(evento.key, indice, total);
    if (destino === null) return;
    evento.preventDefault();
    elegirPorUsuario(destino, true);
  }

  function alPulsarExplorador(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.defaultPrevented || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const destino = indiceDeNumero(evento.key, total);
    if (destino === null) return;
    elegirPorUsuario(destino, evento.target instanceof HTMLButtonElement && evento.target.getAttribute("role") === "tab");
  }

  const variantesActivas = reducido ? variantesReducidas : variantes;
  if (actual === undefined) return null;

  return (
    <div
      ref={contenedor}
      className="explorador"
      data-en-pantalla={enPantalla}
      onKeyDown={alPulsarExplorador}
    >
      <div className="explorador-lista">
        <div ref={lista} className="explorador-pestanas" role="tablist" aria-label="Proyectos" aria-orientation="vertical" onKeyDown={alPulsarLista}>
          <span className="fila-barra" aria-hidden="true" style={{ transform: `translateY(${String(indice * 100)}%)` }} />
          {proyectos.map((proyecto, posicion) => {
            const seleccionado = posicion === indice;
            return (
              <button
                key={proyecto.id}
                ref={(nodo) => {
                  pestanas.current[posicion] = nodo;
                }}
                id={`pestana-${proyecto.id}`}
                type="button"
                role="tab"
                className="fila-proyecto"
                aria-selected={seleccionado}
                aria-controls="panel-proyecto"
                tabIndex={seleccionado ? 0 : -1}
                onClick={() => {
                  elegirPorUsuario(posicion, false);
                }}
                onPointerEnter={() => {
                  precargar(proyecto);
                }}
                onFocus={() => {
                  precargar(proyecto);
                }}
              >
                <span className="fila-numero">{String(posicion + 1).padStart(2, "0")}</span>
                <span className="fila-nombre">{proyecto.nombre}</span>
                <span className="estado-punto fila-punto" data-estado={proyecto.estado} aria-hidden="true" />
                <span className="fila-linea">{resumenesProyectos[proyecto.id]?.linea ?? proyecto.eslogan}</span>
              </button>
            );
          })}
        </div>
        {reducido ? null : (
          <div className="explorador-rotacion">
            <span className="rotacion-pista" aria-hidden="true">
              <span ref={barra} className="rotacion-barra" data-pausada={!activa} />
            </span>
            <button
              type="button"
              className="rotacion-boton"
              onClick={() => {
                setPausaPermanente((valor) => !valor);
              }}
            >
              {pausaPermanente ? "Reanudar rotación" : "Pausar rotación"}
            </button>
          </div>
        )}
      </div>
      <div
        className="explorador-escenario"
        role="tabpanel"
        id="panel-proyecto"
        aria-labelledby={`pestana-${actual.id}`}
        tabIndex={-1}
        onPointerEnter={(evento) => {
          if (evento.pointerType === "mouse") setPunteroEnEscenario(true);
        }}
        onPointerLeave={() => {
          setPunteroEnEscenario(false);
        }}
        onPointerDown={() => {
          registrarInteraccion();
        }}
        onFocus={() => {
          setFocoEnEscenario(true);
        }}
        onBlur={(evento) => {
          if (!evento.currentTarget.contains(evento.relatedTarget)) setFocoEnEscenario(false);
        }}
      >
        <AnimatePresence mode="popLayout" custom={direccion} initial={false}>
          <m.div
            key={actual.id}
            className="escena"
            custom={direccion}
            variants={variantesActivas}
            initial="entrar"
            animate="centro"
            exit="salir"
            transition={{ duration: reducido ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <Escena proyecto={actual} reducido={reducido} />
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
