import { herramientasIa, textoIa } from "../datos/contenido.ts";
import { FichaTecnologia } from "./IconoTecnologia.tsx";
import { Seccion } from "./Seccion.tsx";

export function IaAgentica() {
  return (
    <Seccion id="ia" icono="robot" titulo="IA agéntica">
      <div className="bloque-ia revelar">
        <p className="texto-largo">{textoIa}</p>
        <ul className="fichas">
          {herramientasIa.map((herramienta) => (
            <FichaTecnologia key={herramienta} nombre={herramienta} acento />
          ))}
        </ul>
      </div>
    </Seccion>
  );
}
