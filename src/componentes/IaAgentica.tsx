import { bloquesIa, flujoIa, herramientasIa } from "../datos/contenido.ts";
import { FichaTecnologia } from "./IconoTecnologia.tsx";
import { Texto } from "./Texto.tsx";
import { Seccion } from "./Seccion.tsx";

export function IaAgentica() {
  return (
    <Seccion id="ia" titulo="IA agéntica" terminal="> ia-agentica">
      <div className="bloque-ia">
        <div className="rejilla rejilla-ancha">
          {bloquesIa.map((bloque) => (
            <article key={bloque.titulo} className="panel revelar">
              <h3 className="subtitulo">{bloque.titulo}</h3>
              {bloque.parrafos.map((parrafo) => (
                <p key={parrafo}>
                  <Texto valor={parrafo} />
                </p>
              ))}
            </article>
          ))}
        </div>
        <figure className="flujo revelar">
          <figcaption className="etiqueta-bloque">Mi flujo de trabajo</figcaption>
          <ol className="flujo-pasos">
            {flujoIa.map((paso, indice) => (
              <li key={paso.titulo} className="flujo-paso" style={{ animationDelay: `${String(indice * 1.6)}s` }}>
                <span className="flujo-numero" aria-hidden="true">
                  {indice + 1}
                </span>
                <span className="flujo-titulo">{paso.titulo}</span>
                <span className="flujo-detalle">{paso.detalle}</span>
              </li>
            ))}
          </ol>
          <p className="flujo-retorno">
            <span aria-hidden="true">↺</span> Si algo falla, vuelve al agente con el error y se repite el ciclo.
          </p>
        </figure>
        <ul className="fichas">
          {herramientasIa.map((herramienta) => (
            <FichaTecnologia key={herramienta} nombre={herramienta} acento />
          ))}
        </ul>
      </div>
    </Seccion>
  );
}
