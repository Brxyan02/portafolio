import { useCallback, useContext, useState } from "react";
import type { Captura, VideoProyecto } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { debeIniciarConSonido } from "./preferenciaSonido.ts";
import { ContextoMedio, debeReproducir } from "./contextoMedio.ts";

function VideoEscena({ video, enEscena }: { video: VideoProyecto; enEscena: boolean }) {
  const estado = useContext(ContextoMedio);
  const [fallo, setFallo] = useState(false);
  const { alVideo, completa } = estado;
  const registrar = useCallback(
    (nodo: HTMLVideoElement | null) => {
      if (nodo === null || completa) return;
      alVideo?.(nodo, true);
      return () => {
        alVideo?.(nodo, false);
      };
    },
    [alVideo, completa],
  );

  if (fallo || !debeReproducir(estado, enEscena)) return null;
  return (
    <video
      className="medio-video"
      muted={!(estado.completa && debeIniciarConSonido(video.tieneAudio))}
      loop
      playsInline
      autoPlay
      preload="auto"
      controls={estado.completa}
      ref={registrar}
      poster={rutaPublica(video.poster)}
      aria-label={video.titulo}
      onError={() => {
        setFallo(true);
      }}
      onStalled={() => {
        setFallo(true);
      }}
    >
      {video.srcWebm === undefined ? null : <source src={rutaPublica(video.srcWebm)} type="video/webm" />}
      <source src={rutaPublica(video.src)} type="video/mp4" />
    </video>
  );
}

interface Propiedades {
  captura: Captura;
  clase: string;
  descrita: boolean;
  enEscena: boolean;
}

export function Medio({ captura, clase, descrita, enEscena }: Propiedades) {
  const estado = useContext(ContextoMedio);
  const imagen = <img className={clase} src={rutaPublica(captura.src)} alt={descrita ? captura.alt : ""} width={captura.ancho} height={captura.alto} decoding="async" draggable={false} />;
  if (captura.video === undefined) return imagen;
  return (
    <span className="medio">
      {imagen}
      <VideoEscena key={estado.preferencia} video={captura.video} enEscena={enEscena} />
    </span>
  );
}
