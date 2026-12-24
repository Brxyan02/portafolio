interface Propiedades {
  id: string;
  titulo: string;
}

export function CabeceraSeccion({ id, titulo }: Propiedades) {
  return (
    <header className="cab">
      <h2 id={`${id}-titulo`} className="cab-titulo">
        {titulo}
      </h2>
      <span className="cab-linea" aria-hidden="true" />
    </header>
  );
}
