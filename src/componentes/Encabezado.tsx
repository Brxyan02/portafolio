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

export function Encabezado() {
  return (
    <header className="encabezado">
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <div className="contenedor encabezado-interior vidrio">
        <div className="progreso" aria-hidden="true" />
        <a className="marca" href="#inicio" aria-label="Brayan Carlos, inicio">
          <Logo />
        </a>
        <nav aria-label="Principal">
          <ul className="menu">
            {secciones.map((seccion) => (
              <li key={seccion.id}>
                <a href={`#${seccion.id}`}>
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
