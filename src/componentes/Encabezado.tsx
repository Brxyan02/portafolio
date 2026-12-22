const secciones = [
  { id: "sobre-mi", etiqueta: "Sobre mí" },
  { id: "tecnologias", etiqueta: "Tecnologías" },
  { id: "proyectos", etiqueta: "Proyectos" },
  { id: "experiencia", etiqueta: "Experiencia" },
  { id: "contacto", etiqueta: "Contacto" },
] as const;

export function Encabezado() {
  return (
    <header className="encabezado">
      <div className="progreso" aria-hidden="true" />
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <div className="contenedor encabezado-interior">
        <a className="marca" href="#inicio" aria-label="Brayan Carlos, inicio">
          BC
        </a>
        <nav aria-label="Principal">
          <ul className="menu">
            {secciones.map((seccion) => (
              <li key={seccion.id}>
                <a href={`#${seccion.id}`}>{seccion.etiqueta}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
