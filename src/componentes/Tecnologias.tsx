import { useState } from "react";
import { grupoTecnologias } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";
import { FichaTecnologia, IconoTecnologia } from "./IconoTecnologia.tsx";
import { Seccion } from "./Seccion.tsx";

const iconosGrupo: Readonly<Record<string, NombreIcono>> = {
  Lenguajes: "codigo",
  "Frameworks y librerías": "capas",
  "Backend y datos": "baseDatos",
  DevOps: "servidor",
  Metodologías: "lista",
  "Datos y análisis": "grafica",
};

const nombresUnicos = Array.from(new Set(grupoTecnologias.flatMap((grupo) => grupo.elementos)));
const mitad = Math.ceil(nombresUnicos.length / 2);
const filas: readonly { sentido: "izquierda" | "derecha"; nombres: readonly string[] }[] = [
  { sentido: "izquierda", nombres: nombresUnicos.slice(0, mitad) },
  { sentido: "derecha", nombres: nombresUnicos.slice(mitad) },
];

function FilaLoop({ sentido, nombres }: { sentido: "izquierda" | "derecha"; nombres: readonly string[] }) {
  return (
    <div className="loop-fila" data-sentido={sentido}>
      <ul className="loop-pista">
        {[0, 1].flatMap((copia) =>
          nombres.map((nombre) => (
            <li key={`${String(copia)}-${nombre}`} className="loop-elemento" data-copia={copia}>
              <IconoTecnologia nombre={nombre} />
              <span>{nombre}</span>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}

export function Tecnologias() {
  const [pausado, setPausado] = useState(false);
  return (
    <Seccion id="tecnologias" titulo="Tecnologías" terminal="~/tecnologias">
      <div className="loop" data-pausado={pausado}>
        <div className="loop-filas" aria-hidden="true">
          {filas.map((fila) => (
            <FilaLoop key={fila.sentido} sentido={fila.sentido} nombres={fila.nombres} />
          ))}
        </div>
        <button
          type="button"
          className="loop-pausa"
          aria-pressed={pausado}
          onClick={() => {
            setPausado((valor) => !valor);
          }}
        >
          {pausado ? "Reanudar marquesina" : "Pausar marquesina"}
        </button>
      </div>
      <div className="tec-grupos">
        {grupoTecnologias.map((grupo) => (
          <article key={grupo.nombre} className="tec-grupo revelar">
            <h3 className="tec-grupo-titulo">
              <Icono nombre={iconosGrupo[grupo.nombre] ?? "codigo"} tamano={18} clase="icono-tarjeta" />
              {grupo.nombre}
            </h3>
            <ul className="fichas">
              {grupo.elementos.map((elemento) => (
                <FichaTecnologia key={elemento} nombre={elemento} />
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
