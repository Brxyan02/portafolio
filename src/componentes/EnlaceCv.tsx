import { cv } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { Icono } from "./Icono.tsx";

export function EnlaceCv({ compacto = false, imantado = false }: { compacto?: boolean; imantado?: boolean }) {
  if (!cv.disponible) return null;
  return (
    <li data-iman={imantado ? "" : undefined} data-chispas={imantado ? "" : undefined}>
      <a className={compacto ? "boton boton-icono boton-compacto" : "boton boton-icono"} href={rutaPublica(cv.ruta)} download aria-label={`${cv.etiqueta} en PDF, ${String(cv.tamanoKb)} KB`} type="application/pdf">
        <Icono nombre="certificado" tamano={20} />
        {compacto ? "CV" : cv.etiqueta}
        {compacto ? null : (
          <span className="boton-detalle" aria-hidden="true">
            PDF · {cv.tamanoKb} KB
          </span>
        )}
      </a>
    </li>
  );
}
