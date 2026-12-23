import type { ReactNode } from "react";
import { contacto, etiquetasEstado, enlacesPersonales, estudios, experiencias, grupoTecnologias, hackatones, herramientasIa, proyectos, resumenIa, sobreMi } from "../datos/contenido.ts";
import type { NombreSeccion } from "../utilidades/comandos.ts";
import { sinMarcas } from "./Texto.tsx";
import { EnlaceExterno } from "./EnlaceExterno.tsx";

const totalTecnologias = grupoTecnologias.reduce((suma, grupo) => suma + grupo.elementos.length, 0);

function primeraOracion(texto: string): string {
  const fin = texto.indexOf(". ");
  return fin === -1 ? texto : texto.slice(0, fin + 1);
}

export function resumenDe(seccion: NombreSeccion | "proyectos"): ReactNode[] {
  switch (seccion) {
    case "sobre":
      return [<p key="sobre">{sinMarcas(sobreMi.porQue.at(0) ?? "")}</p>];
    case "tecnologias":
      return [
        <p key="total">
          {totalTecnologias} tecnologías en {grupoTecnologias.length} grupos:
        </p>,
        <p key="grupos" className="atenuado">
          {grupoTecnologias.map((grupo) => `${grupo.nombre} (${String(grupo.elementos.length)})`).join(" · ")}
        </p>,
      ];
    case "ia":
      return [<p key="texto">{resumenIa}</p>, <p key="herramientas" className="atenuado">{herramientasIa.slice(0, 4).join(" · ")}</p>];
    case "proyectos":
      return [
        <ol key="lista" className="resumen-lista">
          {proyectos.map((proyecto, posicion) => (
            <li key={proyecto.nombre}>
              <span className="indice">[{posicion + 1}]</span> {proyecto.nombre} <span className="atenuado">· {proyecto.tecnologias.length > 0 ? proyecto.tecnologias.slice(0, 2).join(", ") : etiquetasEstado[proyecto.estado]}</span>
            </li>
          ))}
        </ol>,
      ];
    case "experiencia":
      return [
        <ul key="lista" className="resumen-lista">
          {experiencias.map((experiencia) => (
            <li key={experiencia.puesto}>
              {experiencia.puesto} <span className="atenuado">· {experiencia.lugar} · {experiencia.periodo}</span>
            </li>
          ))}
        </ul>,
      ];
    case "hackatones":
      return [
        <ul key="lista" className="resumen-lista">
          {hackatones.map((hackaton) => (
            <li key={hackaton.nombre}>
              {hackaton.etiqueta === undefined ? null : <strong>{hackaton.etiqueta} · </strong>}
              {hackaton.nombre}
            </li>
          ))}
        </ul>,
      ];
    case "formacion":
      return [
        <ul key="lista" className="resumen-lista">
          {estudios.map((estudio) => (
            <li key={estudio.titulo}>
              {estudio.titulo} <span className="atenuado">· {estudio.institucion}</span>
            </li>
          ))}
        </ul>,
      ];
    case "contacto":
      return [
        <p key="texto">{primeraOracion(contacto.texto)}</p>,
        <ul key="enlaces" className="enlaces">
          {enlacesPersonales.map((enlace) => (
            <li key={enlace.etiqueta}>
              <EnlaceExterno url={enlace.url} marca={enlace.etiqueta} clase="enlace-subrayado">
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
        </ul>,
      ];
  }
}
