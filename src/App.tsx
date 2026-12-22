import { Contacto } from "./componentes/Contacto.tsx";
import { Encabezado } from "./componentes/Encabezado.tsx";
import { Experiencia } from "./componentes/Experiencia.tsx";
import { Formacion } from "./componentes/Formacion.tsx";
import { IaAgentica } from "./componentes/IaAgentica.tsx";
import { Portada } from "./componentes/Portada.tsx";
import { Proyectos } from "./componentes/Proyectos.tsx";
import { SobreMi } from "./componentes/SobreMi.tsx";
import { Tecnologias } from "./componentes/Tecnologias.tsx";

export function App() {
  return (
    <>
      <Encabezado />
      <main id="contenido">
        <Portada />
        <SobreMi />
        <Tecnologias />
        <IaAgentica />
        <Proyectos />
        <Experiencia />
        <Formacion />
        <Contacto />
      </main>
      <footer className="pie">
        <div className="contenedor">
          <p>Brayan Carlos · Arequipa, Perú</p>
        </div>
      </footer>
    </>
  );
}
