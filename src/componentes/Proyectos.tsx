import { masProyectos } from "../datos/contenido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { ExploradorProyectos } from "./ExploradorProyectos.tsx";
import { Seccion } from "./Seccion.tsx";

export function Proyectos() {
  return (
    <Seccion id="proyectos" titulo="Proyectos" terminal="~/proyectos">
      <ExploradorProyectos />
      <p className="mas-proyectos">
        <EnlaceExterno url={masProyectos.url} marca="GitHub" clase="enlace-subrayado">
          {masProyectos.etiqueta}
        </EnlaceExterno>
      </p>
    </Seccion>
  );
}
