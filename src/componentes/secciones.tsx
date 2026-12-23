import type { ReactNode } from "react";
import { certificaciones, contacto, enlacesPersonales, estudios, experiencias, grupoTecnologias, hackatones, herramientasIa, sobreMi, textoIa } from "../datos/contenido.ts";
import type { NombreSeccion } from "../utilidades/comandos.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { FichaTecnologia } from "./IconoTecnologia.tsx";

export function tituloDe(seccion: NombreSeccion | "proyectos"): string {
  switch (seccion) {
    case "sobre":
      return "Sobre mí";
    case "tecnologias":
      return "Tecnologías";
    case "ia":
      return "IA agéntica";
    case "proyectos":
      return "Proyectos";
    case "experiencia":
      return "Experiencia";
    case "hackatones":
      return "Hackatones";
    case "formacion":
      return "Formación";
    case "contacto":
      return "Contacto";
  }
}

interface PropiedadesFichas {
  elementos: readonly string[];
  acento?: boolean;
}

export function Fichas({ elementos, acento = false }: PropiedadesFichas) {
  return (
    <ul className="fichas">
      {elementos.map((elemento) => (
        <FichaTecnologia key={elemento} nombre={elemento} acento={acento} />
      ))}
    </ul>
  );
}

export function bloquesDe(seccion: NombreSeccion): ReactNode[] {
  const titulo = <h2 key="titulo">{tituloDe(seccion)}</h2>;
  switch (seccion) {
    case "sobre":
      return [titulo, ...sobreMi.map((parrafo) => <p key={parrafo}>{parrafo}</p>)];
    case "tecnologias":
      return [
        titulo,
        ...grupoTecnologias.map((grupo) => (
          <div key={grupo.nombre} className="grupo">
            <h3>{grupo.nombre}</h3>
            <Fichas elementos={grupo.elementos} />
          </div>
        )),
      ];
    case "ia":
      return [titulo, <p key="texto">{textoIa}</p>, <Fichas key="herramientas" elementos={herramientasIa} acento />];
    case "experiencia":
      return [
        titulo,
        ...experiencias.map((experiencia) => (
          <article key={experiencia.puesto} className="grupo">
            <h3>{experiencia.puesto}</h3>
            <p className="meta">
              {experiencia.lugar} · {experiencia.periodo}
            </p>
            <ul className="lista-logros">
              {experiencia.logros.map((logro) => (
                <li key={logro}>{logro}</li>
              ))}
            </ul>
          </article>
        )),
      ];
    case "hackatones":
      return [
        titulo,
        ...hackatones.map((hackaton) => (
          <article key={hackaton.nombre} className="grupo">
            <h3>{hackaton.nombre}</h3>
            <p>{hackaton.descripcion}</p>
          </article>
        )),
      ];
    case "formacion":
      return [
        titulo,
        ...estudios.map((estudio) => (
          <article key={estudio.titulo} className="grupo">
            <h3>{estudio.titulo}</h3>
            <p className="meta">
              {estudio.institucion} · {estudio.periodo}
            </p>
            <p>{estudio.detalle}</p>
          </article>
        )),
        <h3 key="certificaciones" className="subtitulo">
          Certificaciones
        </h3>,
        ...certificaciones.map((grupo) => (
          <div key={grupo.nombre} className="grupo">
            <h4>{grupo.nombre}</h4>
            <ul className="lista-logros">
              {grupo.elementos.map((elemento) => (
                <li key={elemento}>{elemento}</li>
              ))}
            </ul>
          </div>
        )),
      ];
    case "contacto":
      return [
        titulo,
        <p key="texto">{contacto.texto}</p>,
        <ul key="enlaces" className="enlaces">
          {enlacesPersonales.map((enlace) => (
            <li key={enlace.etiqueta}>
              <EnlaceExterno url={enlace.url} clase="enlace-subrayado">
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
        </ul>,
      ];
  }
}
