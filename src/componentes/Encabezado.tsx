import { useEffect, useRef, useState } from "react";
import { useSeccionActiva } from "../diseno/useSeccionActiva.ts";
import { Logo } from "./Logo.tsx";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";

const secciones: readonly { id: string; etiqueta: string; icono: NombreIcono }[] = [
  { id: "proyectos", etiqueta: "Proyectos", icono: "carpeta" },
  { id: "experiencia", etiqueta: "Experiencia", icono: "maletin" },
  { id: "ia", etiqueta: "IA agéntica", icono: "robot" },
  { id: "tecnologias", etiqueta: "Tecnologías", icono: "codigo" },
  { id: "hackatones", etiqueta: "Logros", icono: "trofeo" },
  { id: "sobre-mi", etiqueta: "Sobre mí", icono: "usuario" },
  { id: "contacto", etiqueta: "Contacto", icono: "enlace" },
];

const ids = secciones.map((seccion) => seccion.id);
const ANCHO_BASE = 100;

export function Encabezado() {
  const activa = useSeccionActiva(ids);
  const lista = useRef<HTMLUListElement>(null);
  const [indicador, setIndicador] = useState<{ x: number; ancho: number } | null>(null);

  useEffect(() => {
    function medir() {
      const enlace = activa === null ? null : lista.current?.querySelector<HTMLElement>(`a[href="#${activa}"]`);
      if (enlace === null || enlace === undefined) {
        setIndicador(null);
        return;
      }
      setIndicador({ x: enlace.offsetLeft, ancho: enlace.offsetWidth });
    }
    medir();
    window.addEventListener("resize", medir);
    return () => {
      window.removeEventListener("resize", medir);
    };
  }, [activa]);

  return (
    <header className="encabezado">
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <div className="encabezado-interior vidrio">
        <a className="marca" href="#inicio" aria-label="Brayan Carlos, inicio">
          <Logo />
        </a>
        <nav aria-label="Principal">
          <ul ref={lista} className="menu">
            <span
              className="menu-indicador"
              aria-hidden="true"
              data-visible={indicador !== null}
              style={indicador === null ? undefined : { transform: `translateX(${String(indicador.x)}px) scaleX(${String(indicador.ancho / ANCHO_BASE)})` }}
            />
            {secciones.map((seccion) => (
              <li key={seccion.id}>
                <a href={`#${seccion.id}`} aria-current={activa === seccion.id ? "location" : undefined}>
                  <Icono nombre={seccion.icono} tamano={22} clase="icono-menu" />
                  <span className="etiqueta-menu">{seccion.etiqueta}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
