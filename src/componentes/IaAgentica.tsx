import { herramientasIa, textoIa } from "../datos/contenido.ts";
import { Seccion } from "./Seccion.tsx";

export function IaAgentica() {
  return (
    <Seccion id="ia" icono="robot" titulo="IA agéntica">
      <div className="bloque-ia revelar">
        <p className="texto-largo">{textoIa}</p>
        <ul className="fichas">
          {herramientasIa.map((herramienta) => (
            <li key={herramienta} className="ficha ficha-acento">
              {herramienta}
            </li>
          ))}
        </ul>
      </div>
    </Seccion>
  );
}
