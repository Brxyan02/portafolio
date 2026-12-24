import { useCallback, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { GrupoCaptura, Proyecto } from "../datos/contenido.ts";
import { leyendasDecorativas } from "../datos/leyendas.ts";
import { Icono } from "../componentes/Icono.tsx";
import { GaleriaCapturas } from "../componentes/GaleriaCapturas.tsx";
import type { ContextoMarco } from "../componentes/GaleriaCapturas.tsx";
import { PantallaCompleta } from "../componentes/PantallaCompleta.tsx";
import { ContextoMedio, conexionPermiteVideo } from "./contextoMedio.ts";
import type { PreferenciaVideo } from "./contextoMedio.ts";
import { BarraVideo } from "./BarraVideo.tsx";
import { DiagramaFlujo, DiagramaPhinix } from "./Diagramas.tsx";
import { CarruselCurvo, Laptop, Navegador, Planeta, Telefono } from "./Dispositivos.tsx";
import { INCLINACION_MAXIMA, indicePrincipal, partirCapturas } from "./escena3d.ts";
import { useInclinacion } from "./useInclinacion.ts";
import "./escenario3d.css";

function Marco({ proyecto, contexto, reducido }: { proyecto: Proyecto; contexto: ContextoMarco; reducido: boolean }) {
  const { capturas, indice, direccion } = contexto;
  const { principales, moviles } = partirCapturas(capturas);
  const actual = capturas.at(indice);
  const movil = moviles.at(0);
  const posicionPrincipal = indicePrincipal(capturas, indice);
  const principal = principales.at(posicionPrincipal);
  const enfocaMovil = movil !== undefined && actual?.src === movil.src;

  switch (proyecto.id) {
    case "baratazo":
      return (
        <>
          {principal === undefined ? null : <Laptop captura={principal} direccion={direccion} reducido={reducido} />}
          {movil === undefined ? null : <Telefono captura={movil} indice={enfocaMovil ? indice : -1} direccion={direccion} reducido={reducido} clase="tel-frente-lateral" girar={enfocaMovil} />}
        </>
      );
    case "lector":
      return actual === undefined ? null : <Telefono captura={actual} indice={indice} direccion={direccion} reducido={reducido} siguiente={capturas.at((indice + 1) % capturas.length)} clase="tel-central" />;
    case "andessur": {
      const movilVisible = enfocaMovil ? actual : movil;
      return (
        <>
          <Navegador capturas={principales} indice={posicionPrincipal} solo={movil === undefined} />
          {movilVisible === undefined ? null : <Telefono captura={movilVisible} indice={enfocaMovil ? indice : -1} direccion={direccion} reducido={reducido} clase="tel-lateral-derecho" girar={enfocaMovil} />}
        </>
      );
    }
    case "astrotwin":
      return (
        <>
          <Planeta />
          <CarruselCurvo capturas={capturas} indice={indice} reducido={reducido} />
        </>
      );
    default:
      return null;
  }
}

function Escena3D({ children, reducido }: { children: ReactNode; reducido: boolean }) {
  const zona = useRef<HTMLDivElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  useInclinacion(zona, grupo, INCLINACION_MAXIMA, !reducido);
  return (
    <div ref={zona} className="e3d" data-plano={reducido}>
      <div ref={grupo} className="e3d-grupo">
        {children}
      </div>
    </div>
  );
}

const etiquetasGrupo: Readonly<Record<GrupoCaptura, string>> = { publico: "Sitio público", cms: "CMS propio" };
const ordenGrupos: readonly GrupoCaptura[] = ["publico", "cms"];

export default function Escenario3D({ proyecto, reducido, activo }: { proyecto: Proyecto; reducido: boolean; activo: boolean }) {
  const [grupo, setGrupo] = useState<GrupoCaptura>("publico");
  const [preferencia, setPreferencia] = useState<PreferenciaVideo>("auto");
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const alVideo = useCallback((nodo: HTMLVideoElement, entrando: boolean) => {
    setVideo((previo) => (entrando ? nodo : previo === nodo ? null : previo));
  }, []);
  const [permitido] = useState(() => !reducido && conexionPermiteVideo());
  if (proyecto.capturas.length === 0) return <EscenaDecorativa proyecto={proyecto} reducido={reducido} activo={activo} />;
  const conGrupos = proyecto.capturas.some((captura) => captura.grupo === "cms");
  const capturas = conGrupos ? proyecto.capturas.filter((captura) => (captura.grupo ?? "publico") === grupo) : proyecto.capturas;
  const estado = { activo, detenido: false, completa: false, preferencia, permitido, alVideo };
  return (
    <ContextoMedio value={estado}>
    <div className="e3d-grupos" data-pestanas={conGrupos}>
      {conGrupos ? (
        <div className="e3d-pestanas" role="group" aria-label="Qué mostrar">
          {ordenGrupos.map((opcion) => (
            <button
              key={opcion}
              type="button"
              className="e3d-pestana"
              aria-pressed={opcion === grupo}
              onClick={() => {
                setGrupo(opcion);
              }}
            >
              {etiquetasGrupo[opcion]}
            </button>
          ))}
        </div>
      ) : null}
      <GaleriaCapturas
        key={grupo}
        proyecto={proyecto.nombre}
        capturas={capturas}
        barra={(contexto) => (
          <>
            {contexto.capturas.at(contexto.indice)?.video === undefined ? null : (
              <BarraVideo
                video={video}
                tieneAudio={contexto.capturas.at(contexto.indice)?.video?.tieneAudio === true}
                alIniciar={() => {
                  setPreferencia("reproducir");
                }}
              />
            )}
            {contexto.capturas.length < 2
              ? null
              : ([-1, 1] as const).map((paso) => (
                  <button
                    key={paso}
                    type="button"
                    className={paso < 0 ? "escena-flecha escena-flecha-anterior" : "escena-flecha escena-flecha-siguiente"}
                    aria-label={paso < 0 ? "Captura anterior" : "Captura siguiente"}
                    onClick={() => {
                      contexto.irA(contexto.indice + paso);
                    }}
                  >
                    <Icono nombre="flechaDerecha" tamano={30} />
                  </button>
                ))}
          </>
        )}
        marco={(contexto) => (
          <Escena3D reducido={reducido}>
            <Marco proyecto={proyecto} contexto={contexto} reducido={reducido} />
          </Escena3D>
        )}
      />
    </div>
    </ContextoMedio>
  );
}

function EscenaDecorativa({ proyecto, reducido, activo }: { proyecto: Proyecto; reducido: boolean; activo: boolean }) {
  const [completa, setCompleta] = useState(false);
  const leyenda = leyendasDecorativas[proyecto.id] ?? proyecto.nombre;
  const contenido = proyecto.id === "phinix" ? <DiagramaPhinix reducido={reducido} activo={activo} /> : <DiagramaFlujo reducido={reducido} activo={activo} />;
  return (
    <div className="e3d-decorativa">
      <div className="e3d-marco">
        {contenido}
        <button
          type="button"
          className="galeria-pantalla"
          onClick={() => {
            setCompleta(true);
          }}
        >
          Pantalla completa
        </button>
      </div>
      <p className="galeria-pie">{leyenda}</p>
      {completa ? (
        <PantallaCompleta
          titulo={proyecto.nombre}
          leyenda={leyenda}
          alCerrar={() => {
            setCompleta(false);
          }}
        >
          {contenido}
        </PantallaCompleta>
      ) : null}
    </div>
  );
}
