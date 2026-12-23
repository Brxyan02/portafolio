import { grupoTecnologias } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";
import { Seccion } from "./Seccion.tsx";

const iconosGrupo: Readonly<Record<string, NombreIcono>> = {
  Lenguajes: "codigo",
  "Frameworks y librerías": "capas",
  "Backend y datos": "baseDatos",
  DevOps: "servidor",
  Metodologías: "lista",
  "Datos y análisis": "grafica",
};

interface PropiedadesFranja {
  elementos: readonly string[];
  inversa?: boolean;
}

function Franja({ elementos, inversa = false }: PropiedadesFranja) {
  const lista = elementos.map((elemento) => (
    <li key={elemento} className="ficha">
      {elemento}
    </li>
  ));
  return (
    <div className={inversa ? "franja franja-inversa" : "franja"} aria-hidden="true">
      <ul className="pista">{lista}</ul>
      <ul className="pista pista-copia">{lista}</ul>
    </div>
  );
}

export function Tecnologias() {
  const todas = grupoTecnologias.flatMap((grupo) => grupo.elementos);
  const mitad = Math.ceil(todas.length / 2);
  return (
    <Seccion id="tecnologias" icono="codigo" titulo="Tecnologías">
      <div className="franjas">
        <Franja elementos={todas.slice(0, mitad)} />
        <Franja elementos={todas.slice(mitad)} inversa />
      </div>
      <div className="rejilla">
        {grupoTecnologias.map((grupo) => (
          <article key={grupo.nombre} className="panel revelar">
            <h3 className="subtitulo">
              <Icono nombre={iconosGrupo[grupo.nombre] ?? "codigo"} clase="icono-tarjeta" />
              {grupo.nombre}
            </h3>
            <ul className="fichas">
              {grupo.elementos.map((elemento) => (
                <li key={elemento} className="ficha">
                  {elemento}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
