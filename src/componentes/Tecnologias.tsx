import { grupoTecnologias } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";
import { FichaTecnologia, LogoDestacado } from "./IconoTecnologia.tsx";
import { Seccion } from "./Seccion.tsx";

const iconosGrupo: Readonly<Record<string, NombreIcono>> = {
  Lenguajes: "codigo",
  "Frameworks y librerías": "capas",
  "Backend y datos": "baseDatos",
  DevOps: "servidor",
  Metodologías: "lista",
  "Datos y análisis": "grafica",
};

const destacadas: readonly string[] = ["TypeScript", "React", "Node.js", "Python", "PostgreSQL", "Docker", "Git y GitHub", "Linux"];

const largoMaximoEnLinea = 22;

export function Tecnologias() {
  return (
    <Seccion id="tecnologias" titulo="Tecnologías" terminal="~/tecnologias">
      <ul className="destacadas">
        {destacadas.map((nombre) => (
          <LogoDestacado key={nombre} nombre={nombre} />
        ))}
      </ul>
      <div className="rejilla-tecnologias">
        {grupoTecnologias.map((grupo) => (
          <article key={grupo.nombre} className="panel revelar">
            <h3 className="subtitulo">
              <Icono nombre={iconosGrupo[grupo.nombre] ?? "codigo"} clase="icono-tarjeta" />
              {grupo.nombre}
            </h3>
            <ul className="fichas">
              {grupo.elementos.map((elemento) => (
                <FichaTecnologia key={elemento} nombre={elemento} ancha={elemento.length > largoMaximoEnLinea} />
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
