import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { enlacesDeProyecto, etiquetasEstado, proyectos } from "../datos/contenido.ts";
import type { Proyecto } from "../datos/contenido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Fichas } from "./secciones.tsx";

const DESPLAZAMIENTO = 48;

const variantes = {
  entrar: (direccion: number) => ({ x: direccion * DESPLAZAMIENTO, opacity: 0 }),
  centro: { x: 0, opacity: 1 },
  salir: (direccion: number) => ({ x: direccion * -DESPLAZAMIENTO, opacity: 0 }),
};

const variantesReducidas = {
  entrar: { opacity: 0 },
  centro: { opacity: 1 },
  salir: { opacity: 0 },
};

interface PropiedadesDetalle {
  proyecto: Proyecto;
}

export function DetalleProyecto({ proyecto }: PropiedadesDetalle) {
  return (
    <>
      <h3>{proyecto.nombre}</h3>
      <p className="meta">{etiquetasEstado[proyecto.estado]}</p>
      <p>{proyecto.eslogan}</p>
      <p>{proyecto.problema}</p>
      <ul className="lista-logros">
        {proyecto.queHace.map((punto) => (
          <li key={punto}>{punto}</li>
        ))}
      </ul>
      {proyecto.rol === undefined ? null : <p>Mi rol: {proyecto.rol}</p>}
      {proyecto.tecnologias.length > 0 ? <Fichas elementos={proyecto.tecnologias} /> : null}
      {proyecto.nota === undefined ? null : <p className="meta">{proyecto.nota}</p>}
      <ul className="enlaces">
        {enlacesDeProyecto(proyecto).map((enlace) => (
          <li key={enlace.url}>
            <EnlaceExterno url={enlace.url} clase="enlace-subrayado">
              {enlace.etiqueta}
            </EnlaceExterno>
          </li>
        ))}
      </ul>
    </>
  );
}

interface Propiedades {
  indiceInicial: number | null;
}

export function ProyectosConsola({ indiceInicial }: Propiedades) {
  const [seleccion, setSeleccion] = useState<number | null>(indiceInicial);
  const [direccion, setDireccion] = useState(1);
  const reducido = useReducedMotion() ?? false;
  const pendiente = useRef<string | null>(null);
  const total = proyectos.length;
  const proyecto = seleccion === null ? undefined : proyectos.at(seleccion);

  function abrir(destino: number | null, sentido: number, foco: string) {
    pendiente.current = foco;
    setDireccion(sentido);
    setSeleccion(destino === null ? null : (destino + total) % total);
  }

  function enfocarSiPendiente(identificador: string) {
    return (elemento: HTMLButtonElement | null) => {
      if (elemento !== null && pendiente.current === identificador) {
        pendiente.current = null;
        elemento.focus();
      }
    };
  }

  return (
    <div className="carril">
      <AnimatePresence mode="popLayout" custom={direccion} initial={indiceInicial !== null}>
        <m.div
          key={proyecto === undefined || seleccion === null ? "lista" : `detalle-${String(seleccion)}`}
          custom={direccion}
          variants={reducido ? variantesReducidas : variantes}
          initial="entrar"
          animate="centro"
          exit="salir"
          transition={{ duration: reducido ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          {proyecto === undefined || seleccion === null ? (
            <>
              <p className="ayuda-linea">Elige uno con clic, Enter o escribe «proyecto 1».</p>
              <ol className="filas">
                {proyectos.map((elemento, posicion) => (
                  <li key={elemento.nombre}>
                    <button
                      type="button"
                      className="fila"
                      ref={enfocarSiPendiente(`fila-${String(posicion)}`)}
                      onClick={() => {
                        abrir(posicion, 1, "volver");
                      }}
                    >
                      <span className="fila-numero" aria-hidden="true">
                        [{posicion + 1}]
                      </span>
                      <span className="fila-nombre">{elemento.nombre}</span>
                      <span className="fila-tecnologias">{elemento.tecnologias.length > 0 ? elemento.tecnologias.join(" · ") : etiquetasEstado[elemento.estado]}</span>
                      <span className="fila-flecha" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <article className="consola-detalle">
              <DetalleProyecto proyecto={proyecto} />
              <div className="consola-controles">
                <button
                  type="button"
                  className="boton"
                  ref={enfocarSiPendiente("volver")}
                  onClick={() => {
                    abrir(null, -1, `fila-${String(seleccion)}`);
                  }}
                >
                  ← Volver a la lista
                </button>
                <button
                  type="button"
                  className="boton"
                  onClick={() => {
                    abrir(seleccion - 1, -1, "volver");
                  }}
                >
                  Proyecto anterior
                </button>
                <button
                  type="button"
                  className="boton"
                  onClick={() => {
                    abrir(seleccion + 1, 1, "volver");
                  }}
                >
                  Proyecto siguiente
                </button>
              </div>
            </article>
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
