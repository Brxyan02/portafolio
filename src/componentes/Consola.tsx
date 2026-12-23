import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent, MouseEvent, ReactNode, SyntheticEvent } from "react";
import { persona, proyectos } from "../datos/contenido.ts";
import { abrirProyectoEnExplorador } from "../utilidades/exploradorProyectos.ts";
import { autocompletar, coincidencias, comandosVisibles, idDeSeccion, interpretar } from "../utilidades/comandos.ts";
import type { NombreSeccion } from "../utilidades/comandos.ts";
import { efecto } from "../utilidades/sonido.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";
import { Bloques } from "./Bloques.tsx";
import type { Entrada } from "./PantallaEntrada.tsx";
import { ProyectosConsola } from "./ProyectosConsola.tsx";
import { resumenDe } from "./resumenes.tsx";
import { bloquesDe, tituloDe } from "./secciones.tsx";

type Contenido =
  | { tipo: "bienvenida" }
  | { tipo: "ayuda" }
  | { tipo: "seccion"; seccion: NombreSeccion }
  | { tipo: "proyectos"; indice: number | null }
  | { tipo: "error"; mensaje: string };

interface Registro {
  id: number;
  comando: string | null;
  contenido: Contenido;
  animar: boolean;
  demo: boolean;
}

type Modo = "compacta" | "completa";

interface Propiedades {
  modo: Modo;
  alIr: (id: string) => void;
  entrada?: Entrada;
  alAbrirCompleta?: () => void;
}

const iconosComando: ReadonlyMap<string, NombreIcono> = new Map<string, NombreIcono>(Object.entries({
  sobre: "usuario",
  tecnologias: "codigo",
  ia: "robot",
  proyectos: "carpeta",
  experiencia: "maletin",
  hackatones: "trofeo",
  formacion: "birrete",
  contacto: "enlace",
  ayuda: "ayuda",
  limpiar: "cerrar",
} satisfies Record<string, NombreIcono>));

const comandosCompactos = ["proyectos", "experiencia", "ia", "hackatones", "contacto"] as const;

const descripciones: readonly { comando: string; descripcion: string }[] = [
  { comando: "proyectos", descripcion: "lo que he construido; abre uno con «proyecto 1»" },
  { comando: "experiencia", descripcion: "prácticas y trabajo real" },
  { comando: "ia", descripcion: "cómo trabajo con agentes de IA" },
  { comando: "tecnologias", descripcion: "lenguajes, frameworks, devops y datos" },
  { comando: "hackatones", descripcion: "hackatones y logros" },
  { comando: "formacion", descripcion: "estudios y certificaciones" },
  { comando: "sobre", descripcion: "quién soy" },
  { comando: "contacto", descripcion: "enlaces para escribirme" },
  { comando: "ir proyectos", descripcion: "baja a esa sección de la página" },
  { comando: "limpiar", descripcion: "borra la consola" },
];

const indicadorPrompt = "visitante:~$";
const comandoDemo = "proyectos";
const esperaDemo = 1400;
const pasoDemo = 85;
const pausaDemo = 380;

function esPantallaTactil(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

export function Consola({ modo, alIr, entrada, alAbrirCompleta }: Propiedades) {
  const completa = modo === "completa";
  const movimientoReducido = useMovimientoReducido();
  const [registros, setRegistros] = useState<readonly Registro[]>(() =>
    completa ? [{ id: 0, comando: null, contenido: { tipo: "bienvenida" }, animar: !movimientoReducido, demo: false }] : [],
  );
  const [valor, setValor] = useState("");
  const [posicion, setPosicion] = useState(0);
  const [textoDemo, setTextoDemo] = useState("");
  const [historial, setHistorial] = useState<readonly string[]>([]);
  const [recorrido, setRecorrido] = useState<number | null>(null);
  const siguienteId = useRef(1);
  const temporizadores = useRef<number[]>([]);
  const demoDetenida = useRef(false);
  const entradaTexto = useRef<HTMLInputElement>(null);
  const salida = useRef<HTMLDivElement>(null);
  const ultimo = useRef<HTMLElement>(null);
  const cantidad = registros.length;
  const sugeridos = coincidencias(valor);
  const idCampo = `comando-${modo}`;
  const textoVisible = valor === "" ? textoDemo : valor;
  const posicionVisible = valor === "" ? textoDemo.length : posicion;

  function limpiarTemporizadores() {
    for (const temporizador of temporizadores.current) window.clearTimeout(temporizador);
    temporizadores.current = [];
  }

  function detenerDemo() {
    demoDetenida.current = true;
    limpiarTemporizadores();
    setTextoDemo("");
  }

  const agregar = useCallback(
    (comando: string | null, contenido: Contenido, demo = false) => {
      const id = siguienteId.current;
      siguienteId.current += 1;
      setRegistros((anteriores) => [...anteriores, { id, comando, contenido, animar: !movimientoReducido, demo }].slice(-100));
    },
    [movimientoReducido],
  );

  useEffect(() => {
    if (completa && !esPantallaTactil()) entradaTexto.current?.focus();
  }, [completa]);

  useEffect(() => {
    if (completa || entrada !== "dentro" || movimientoReducido || demoDetenida.current) return;
    for (let letras = 1; letras <= comandoDemo.length; letras += 1) {
      temporizadores.current.push(
        window.setTimeout(
          () => {
            setTextoDemo(comandoDemo.slice(0, letras));
          },
          esperaDemo + (letras - 1) * pasoDemo,
        ),
      );
    }
    temporizadores.current.push(
      window.setTimeout(
        () => {
          setTextoDemo("");
          agregar(comandoDemo, { tipo: "proyectos", indice: null }, true);
        },
        esperaDemo + comandoDemo.length * pasoDemo + pausaDemo,
      ),
    );
    return () => {
      limpiarTemporizadores();
      setTextoDemo("");
    };
  }, [completa, entrada, movimientoReducido, agregar]);

  useEffect(() => {
    const contenedor = salida.current;
    const registro = ultimo.current;
    if (contenedor === null || registro === null || cantidad === 0) return;
    contenedor.scrollTo({ top: Math.max(registro.offsetTop - 8, 0), behavior: movimientoReducido ? "auto" : "smooth" });
  }, [cantidad, movimientoReducido]);

  function ejecutar(texto: string) {
    detenerDemo();
    const orden = interpretar(texto, proyectos.length);
    if (orden.tipo === "vacio") return;
    const comando = texto.trim();
    setHistorial((anterior) => (anterior.at(-1) === comando ? anterior : [...anterior, comando].slice(-50)));
    setRecorrido(null);
    switch (orden.tipo) {
      case "limpiar":
        setRegistros([]);
        return;
      case "ir":
        alIr(orden.destino);
        return;
      case "ayuda":
        agregar(comando, { tipo: "ayuda" });
        return;
      case "proyectos":
        agregar(comando, { tipo: "proyectos", indice: null });
        return;
      case "proyecto": {
        agregar(comando, { tipo: "proyectos", indice: orden.indice });
        const abierto = proyectos.at(orden.indice);
        if (abierto !== undefined) abrirProyectoEnExplorador(abierto.id);
        return;
      }
      case "seccion":
        agregar(comando, { tipo: "seccion", seccion: orden.seccion });
        return;
      case "error":
        agregar(comando, { tipo: "error", mensaje: orden.mensaje });
        return;
    }
  }

  function ejecutarDesdeBoton(comando: string) {
    ejecutar(comando);
    setValor("");
    setPosicion(0);
    if (completa && !esPantallaTactil()) entradaTexto.current?.focus();
  }

  function alEnviar(evento: SyntheticEvent) {
    evento.preventDefault();
    ejecutar(valor);
    setValor("");
    setPosicion(0);
  }

  function alCambiar(evento: ChangeEvent<HTMLInputElement>) {
    efecto("tecla");
    setValor(evento.currentTarget.value);
    setPosicion(evento.currentTarget.selectionStart ?? evento.currentTarget.value.length);
    setRecorrido(null);
  }

  function alSeleccionar(evento: SyntheticEvent<HTMLInputElement>) {
    setPosicion(evento.currentTarget.selectionStart ?? valor.length);
  }

  function fijarValor(nuevo: string) {
    setValor(nuevo);
    setPosicion(nuevo.length);
  }

  function alPulsarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "Tab" && !evento.shiftKey && valor.trim() !== "") {
      const resultado = autocompletar(valor);
      if (resultado.opciones.length > 0) {
        evento.preventDefault();
        fijarValor(resultado.texto);
      }
      return;
    }
    if (evento.key === "ArrowUp" && historial.length > 0) {
      evento.preventDefault();
      const destino = recorrido === null ? historial.length - 1 : Math.max(recorrido - 1, 0);
      setRecorrido(destino);
      fijarValor(historial.at(destino) ?? "");
      return;
    }
    if (evento.key === "ArrowDown" && recorrido !== null) {
      evento.preventDefault();
      const destino = recorrido + 1;
      if (destino >= historial.length) {
        setRecorrido(null);
        fijarValor("");
        return;
      }
      setRecorrido(destino);
      fijarValor(historial.at(destino) ?? "");
      return;
    }
    if (evento.key === "l" && evento.ctrlKey) {
      evento.preventDefault();
      setRegistros([]);
    }
  }

  function alPulsarSalida(evento: MouseEvent<HTMLDivElement>) {
    if (!completa || esPantallaTactil() || !(evento.target instanceof Element) || evento.target.closest("a, button") !== null) return;
    if (window.getSelection()?.toString() === "") entradaTexto.current?.focus();
  }

  const antes = textoVisible.slice(0, posicionVisible);
  const bajoCursor = textoVisible.at(posicionVisible) ?? " ";
  const despues = textoVisible.slice(posicionVisible + 1);
  const comandos = completa ? comandosVisibles : comandosCompactos;

  return (
    <div
      className={completa ? "consola consola-completa" : "consola consola-compacta"}
      onPointerDownCapture={detenerDemo}
      onFocusCapture={detenerDemo}
      onKeyDownCapture={detenerDemo}
    >
      {completa ? null : (
        <div className="consola-cabecera">
          <p className="consola-titulo">
            <Icono nombre="terminal" tamano={22} clase="icono-consola" />
            Prueba la terminal
          </p>
          {alAbrirCompleta === undefined ? null : (
            <button type="button" className="consola-ampliar" onClick={alAbrirCompleta}>
              <Icono nombre="flecha" tamano={16} />
              Abrir completa
            </button>
          )}
        </div>
      )}
      <div
        ref={salida}
        className="salida"
        role="log"
        aria-live="polite"
        aria-label="Salida de la consola"
        tabIndex={0}
        onClick={alPulsarSalida}
      >
        {registros.length === 0 ? (
          <p className="ayuda-linea">{completa ? "Consola limpia. Escribe ayuda o pulsa un comando." : "Pulsa un comando o escríbelo abajo: aquí aparece la respuesta."}</p>
        ) : null}
        {registros.map((registro, indice) => (
          <article key={registro.id} ref={indice === registros.length - 1 ? ultimo : undefined} className="registro" aria-hidden={registro.demo ? true : undefined}>
            {registro.comando === null ? null : (
              <p className="eco">
                <span className="prompt" aria-hidden="true">
                  {indicadorPrompt}
                </span>{" "}
                {registro.comando}
              </p>
            )}
            <ContenidoRegistro registro={registro} completa={completa} ejecutar={ejecutarDesdeBoton} alIr={alIr} />
          </article>
        ))}
      </div>
      <nav className="comandos" aria-label="Comandos">
        <ul>
          {comandos.map((comando) => (
            <li key={comando}>
              <button
                type="button"
                className="boton boton-comando"
                data-coincide={sugeridos.includes(comando)}
                onClick={() => {
                  ejecutarDesdeBoton(comando);
                }}
              >
                <Icono nombre={iconosComando.get(comando) ?? "terminal"} tamano={20} />
                {comando}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <form className="linea-prompt" onSubmit={alEnviar}>
        <span className="prompt" aria-hidden="true">
          {indicadorPrompt}
        </span>
        <label htmlFor={idCampo} className="solo-lectores">
          Escribe un comando
        </label>
        <div className="campo">
          <div className="espejo" aria-hidden="true">
            {antes}
            <span className="cursor">{bajoCursor}</span>
            {despues}
          </div>
          <input
            ref={entradaTexto}
            id={idCampo}
            className="entrada-comando"
            type="text"
            value={valor}
            maxLength={32}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            onChange={alCambiar}
            onSelect={alSeleccionar}
            onKeyDown={alPulsarTecla}
          />
        </div>
      </form>
    </div>
  );
}

interface PropiedadesContenido {
  registro: Registro;
  completa: boolean;
  ejecutar: (comando: string) => void;
  alIr: (id: string) => void;
}

interface PropiedadesVerSeccion {
  id: string;
  alIr: (id: string) => void;
}

function VerSeccion({ id, alIr }: PropiedadesVerSeccion) {
  return (
    <a
      className="ver-seccion"
      href={`#${id}`}
      onClick={(evento) => {
        evento.preventDefault();
        alIr(id);
      }}
    >
      ver sección →
    </a>
  );
}

function bloquesCompactos(contenido: Contenido, alIr: (id: string) => void): ReactNode[] | null {
  switch (contenido.tipo) {
    case "seccion":
      return [...resumenDe(contenido.seccion), <VerSeccion key="ver" id={idDeSeccion(contenido.seccion)} alIr={alIr} />];
    case "proyectos": {
      const proyecto = contenido.indice === null ? undefined : proyectos.at(contenido.indice);
      if (proyecto === undefined) return [...resumenDe("proyectos"), <VerSeccion key="ver" id="proyectos" alIr={alIr} />];
      return [
        <p key="nombre">
          <strong>{proyecto.nombre}</strong>
        </p>,
        <p key="eslogan">{proyecto.eslogan}</p>,
        <p key="problema" className="atenuado">
          {proyecto.problema}
        </p>,
        <VerSeccion key="ver" id="proyectos" alIr={alIr} />,
      ];
    }
    default:
      return null;
  }
}

function ContenidoRegistro({ registro, completa, ejecutar, alIr }: PropiedadesContenido) {
  const { contenido, animar } = registro;
  const compactos = completa ? null : bloquesCompactos(contenido, alIr);
  if (compactos !== null) return <Bloques animar={animar} bloques={compactos} />;
  switch (contenido.tipo) {
    case "bienvenida":
      return (
        <Bloques
          animar={animar}
          bloques={[
            <p key="nombre" className="consola-nombre">
              {persona.nombre}
            </p>,
            <p key="rol" className="atenuado">
              {persona.rol}
            </p>,
            <p key="pista" className="aviso">
              Escribe ayuda o pulsa un comando. Tab completa, ↑ ↓ recorren el historial, Esc cierra.
            </p>,
          ]}
        />
      );
    case "seccion":
      return <Bloques animar={animar} bloques={bloquesDe(contenido.seccion)} />;
    case "error":
      return (
        <Bloques
          animar={animar}
          bloques={[
            <p key="error" className="aviso" role="alert">
              error: {contenido.mensaje}
            </p>,
          ]}
        />
      );
    case "proyectos":
      return (
        <Bloques
          animar={animar}
          bloques={[<h2 key="titulo">{tituloDe("proyectos")}</h2>, <ProyectosConsola key="proyectos" indiceInicial={contenido.indice} />]}
        />
      );
    case "ayuda":
      return (
        <Bloques
          animar={animar}
          bloques={[
            <h2 key="titulo">Ayuda</h2>,
            <p key="texto">{completa ? "Cada comando imprime una sección. Pulsa uno o escríbelo en el prompt." : "Pulsa un comando o escríbelo. Abre la terminal completa con la tecla ` o Ctrl+K."}</p>,
            <ul key="lista" className="lista-ayuda">
              {descripciones.map((elemento) => (
                <li key={elemento.comando}>
                  <button
                    type="button"
                    className="comando-enlace"
                    onClick={() => {
                      ejecutar(elemento.comando);
                    }}
                  >
                    {elemento.comando}
                  </button>
                  <span>{elemento.descripcion}</span>
                </li>
              ))}
            </ul>,
            <p key="atajos" className="aviso">
              Atajos: Tab completa · ↑ ↓ historial · Ctrl+L limpia la consola.
            </p>,
          ]}
        />
      );
  }
}
