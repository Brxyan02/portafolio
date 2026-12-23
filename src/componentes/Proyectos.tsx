import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useState } from "react";
import { proyectos } from "../datos/contenido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { FichaTecnologia } from "./IconoTecnologia.tsx";
import { Seccion } from "./Seccion.tsx";

const DESPLAZAMIENTO = 56;

const variantes = {
  entrada: (direccion: number) => ({ x: direccion * DESPLAZAMIENTO, opacity: 0 }),
  centro: { x: 0, opacity: 1 },
  salida: (direccion: number) => ({ x: direccion * -DESPLAZAMIENTO, opacity: 0 }),
};

const variantesReducidas = {
  entrada: { opacity: 0 },
  centro: { opacity: 1 },
  salida: { opacity: 0 },
};

export function Proyectos() {
  const [indice, setIndice] = useState(0);
  const [direccion, setDireccion] = useState(1);
  const movimientoReducido = useReducedMotion() ?? false;
  const proyecto = proyectos.at(indice);

  function irA(destino: number) {
    const total = proyectos.length;
    const siguiente = (destino + total) % total;
    if (siguiente === indice) return;
    setDireccion(destino > indice ? 1 : -1);
    setIndice(siguiente);
  }

  if (proyecto === undefined) return null;

  return (
    <Seccion id="proyectos" icono="carpeta" titulo="Proyectos">
      <LazyMotion features={domAnimation}>
        <div className="visor revelar">
          <ul className="lista-proyectos">
            {proyectos.map((elemento, posicion) => (
              <li key={elemento.nombre}>
                <button
                  type="button"
                  className="item-proyecto"
                  aria-current={posicion === indice}
                  onClick={() => {
                    irA(posicion);
                  }}
                >
                  <span>{elemento.nombre}</span>
                  <span className="flecha" aria-hidden="true">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="detalle" aria-live="polite">
            <AnimatePresence mode="popLayout" custom={direccion} initial={false}>
              <m.article
                key={proyecto.nombre}
                className="panel panel-proyecto"
                custom={direccion}
                variants={movimientoReducido ? variantesReducidas : variantes}
                initial="entrada"
                animate="centro"
                exit="salida"
                transition={{ duration: movimientoReducido ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <h3 className="subtitulo">{proyecto.nombre}</h3>
                <p>{proyecto.descripcion}</p>
                <ul className="fichas">
                  {proyecto.tecnologias.map((tecnologia) => (
                    <FichaTecnologia key={tecnologia} nombre={tecnologia} />
                  ))}
                </ul>
                <ul className="enlaces">
                  {proyecto.enlaces.map((enlace) => (
                    <li key={enlace.url}>
                      <EnlaceExterno url={enlace.url} clase="enlace-subrayado">
                        {enlace.etiqueta}
                      </EnlaceExterno>
                    </li>
                  ))}
                </ul>
              </m.article>
            </AnimatePresence>
          </div>
          <div className="controles-visor">
            <button
              type="button"
              className="boton"
              onClick={() => {
                irA(indice - 1);
              }}
            >
              ← Anterior
            </button>
            <p className="contador" aria-hidden="true">
              {indice + 1} / {proyectos.length}
            </p>
            <button
              type="button"
              className="boton"
              onClick={() => {
                irA(indice + 1);
              }}
            >
              Siguiente →
            </button>
          </div>
        </div>
      </LazyMotion>
    </Seccion>
  );
}
