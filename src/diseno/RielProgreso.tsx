import { useEffect, useRef } from "react";
import { suscribirDesplazamiento } from "./desplazamiento.ts";
import { ordenSecciones } from "./secciones.ts";
import { useSeccionActiva } from "./useSeccionActiva.ts";

const nombres: Readonly<Record<string, string>> = {
  proyectos: "Proyectos",
  experiencia: "Experiencia",
  ia: "IA",
  tecnologias: "Tecnologías",
  hackatones: "Logros",
  formacion: "Formación",
  "sobre-mi": "Sobre mí",
  contacto: "Contacto",
};

export function RielProgreso() {
  const relleno = useRef<HTMLSpanElement>(null);
  const activa = useSeccionActiva(ordenSecciones);

  useEffect(() => {
    return suscribirDesplazamiento((estado) => {
      if (relleno.current !== null) relleno.current.style.transform = `scaleY(${estado.progreso.toFixed(3)})`;
    });
  }, []);

  return (
    <div className="riel" aria-hidden="true">
      <span className="riel-pista">
        <span ref={relleno} className="riel-relleno" />
      </span>
      <ul className="riel-puntos">
        {ordenSecciones.map((id) => (
          <li key={id}>
            <a href={`#${id}`} tabIndex={-1} className="riel-punto" data-activo={activa === id} title={nombres[id]}>
              <span className="riel-etiqueta">{nombres[id]}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
