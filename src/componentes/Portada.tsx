import { useEffect, useEffectEvent, useRef, useState } from "react";
import { datosClave, enlacesPersonales, persona } from "../datos/contenido.ts";
import { apellidos, nombres } from "../utilidades/nombrePartes.ts";
import { debeMostrarIdle, debePrecargarIdle, leerConexion, UMBRAL_PRECARGA } from "../utilidades/secuenciaVideo.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { fijarActivado, leerActivado, marcarListoParaMusica } from "../utilidades/sonido.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { useSonidoActivado } from "../utilidades/useSonidoActivado.ts";
import { EnlaceCv } from "./EnlaceCv.tsx";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Icono } from "./Icono.tsx";
import { Texto } from "./Texto.tsx";
import { TextoGlitch } from "./TextoGlitch.tsx";
import { ControlSonido } from "./ControlSonido.tsx";
import { Consola } from "./Consola.tsx";
import type { Entrada } from "./PantallaEntrada.tsx";

interface Propiedades {
  entrada: Entrada;
  alIr: (id: string) => void;
  alAbrirTerminal: () => void;
}

export function Portada({ entrada, alIr, alAbrirTerminal }: Propiedades) {
  const movimientoReducido = useMovimientoReducido();
  const [videoFallo, setVideoFallo] = useState(false);
  const activado = useSonidoActivado();
  const [bloqueado, setBloqueado] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const idle = useRef<HTMLVideoElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const [idleSolicitado, setIdleSolicitado] = useState(false);
  const [idleListo, setIdleListo] = useState(false);
  const [idleFallo, setIdleFallo] = useState(false);
  const [entradaTerminada, setEntradaTerminada] = useState(false);
  const [idleVisible, setIdleVisible] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const videoTerminado = useRef(false);
  const ambienteTerminado = useRef(false);
  const conVideo = !movimientoReducido && !videoFallo;
  const sonidoActivo = activado && !bloqueado;

  function evaluarPrecarga(progreso: number, terminado: boolean) {
    if (idleSolicitado) return;
    const permitido = debePrecargarIdle({
      conexion: leerConexion(),
      progreso,
      terminado,
      movimientoReducido,
    });
    if (permitido) setIdleSolicitado(true);
  }

  function revisarMusica() {
    if (videoTerminado.current && ambienteTerminado.current) marcarListoParaMusica(true);
  }

  function reproducirAmbiente() {
    const reproductor = audio.current;
    if (reproductor === null) return;
    reproductor.play().catch((fallo: unknown) => {
      if (fallo instanceof DOMException && fallo.name === "NotAllowedError") setBloqueado(true);
      ambienteTerminado.current = true;
      revisarMusica();
    });
  }

  const iniciarReproduccion = useEffectEvent(() => {
    video.current?.play().catch(() => {
      setVideoFallo(true);
      marcarListoParaMusica(true);
    });
    if (leerActivado()) {
      reproducirAmbiente();
    } else {
      ambienteTerminado.current = true;
      revisarMusica();
    }
  });

  useEffect(() => {
    if (entrada === "pendiente" || !conVideo) return;
    iniciarReproduccion();
  }, [entrada, conVideo]);

  useEffect(() => {
    if (!debeMostrarIdle({ entradaTerminada, idleListo, idleFallo })) return;
    const reproductor = idle.current;
    if (reproductor === null) return;
    reproductor
      .play()
      .then(() => {
        if (videoTerminado.current) setIdleVisible(true);
      })
      .catch(() => {
        setIdleFallo(true);
      });
  }, [entradaTerminada, idleListo, idleFallo]);

  useEffect(() => {
    const reproductor = idle.current;
    const zona = escenario.current;
    if (!idleVisible || reproductor === null || zona === null) return;
    let enPantalla = true;
    const sincronizar = () => {
      if (enPantalla && !document.hidden) {
        reproductor.play().catch(() => undefined);
      } else {
        reproductor.pause();
      }
    };
    const observador = new IntersectionObserver((registros) => {
      enPantalla = registros.some((registro) => registro.isIntersecting);
      sincronizar();
    });
    observador.observe(zona);
    document.addEventListener("visibilitychange", sincronizar);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", sincronizar);
      reproductor.pause();
    };
  }, [idleVisible]);

  function alternarSonido() {
    const reproductor = audio.current;
    const pelicula = video.current;
    if (reproductor === null || pelicula === null) {
      fijarActivado(!sonidoActivo);
      return;
    }
    if (sonidoActivo) {
      reproductor.pause();
      fijarActivado(false);
      return;
    }
    const todoTerminado = videoTerminado.current && ambienteTerminado.current && !bloqueado;
    fijarActivado(true);
    setBloqueado(false);
    if (todoTerminado) return;
    videoTerminado.current = false;
    ambienteTerminado.current = false;
    setEntradaTerminada(false);
    setIdleVisible(false);
    marcarListoParaMusica(false);
    pelicula.currentTime = 0;
    reproductor.currentTime = 0;
    pelicula.play().catch(() => {
      setVideoFallo(true);
      marcarListoParaMusica(true);
    });
    reproducirAmbiente();
  }

  return (
    <section id="inicio" tabIndex={-1} className="portada" aria-labelledby="titulo-portada">
      <div ref={escenario} className="escenario">
        {conVideo ? (
          <video
            ref={video}
            className="escenario-medio"
            muted
            playsInline
            preload="auto"
            onTimeUpdate={(evento) => {
              const medio = evento.currentTarget;
              if (medio.duration > 0) evaluarPrecarga(medio.currentTime / medio.duration, false);
            }}
            onEnded={() => {
              videoTerminado.current = true;
              setEntradaTerminada(true);
              evaluarPrecarga(UMBRAL_PRECARGA, true);
              revisarMusica();
            }}
            poster={rutaPublica("imagenes/avatar-inicio.webp")}
            aria-hidden="true"
          >
            <source src={rutaPublica("video/avatar.webm")} type="video/webm" />
            <source
              src={rutaPublica("video/avatar.mp4")}
              type="video/mp4"
              onError={() => {
                setVideoFallo(true);
              }}
            />
          </video>
        ) : (
          <img
            className="escenario-medio"
            src={rutaPublica("imagenes/avatar-final.webp")}
            alt={persona.descripcionAvatar}
            width={1920}
            height={1080}
            fetchPriority="high"
          />
        )}
        {conVideo && idleSolicitado && !idleFallo ? (
          <video
            ref={idle}
            className={idleVisible ? "escenario-medio escenario-idle escenario-idle-visible" : "escenario-medio escenario-idle"}
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onCanPlayThrough={() => {
              setIdleListo(true);
            }}
            onError={() => {
              setIdleFallo(true);
            }}
            onTransitionEnd={() => {
              if (idleVisible) video.current?.pause();
            }}
          >
            <source src={rutaPublica("video/idle.webm")} type="video/webm" />
            <source
              src={rutaPublica("video/idle.mp4")}
              type="video/mp4"
              onError={() => {
                setIdleFallo(true);
              }}
            />
          </video>
        ) : null}
        {conVideo ? (
          <>
            <audio
              ref={audio}
              preload="none"
              src={rutaPublica("audio/ambiente.m4a")}
              onEnded={() => {
                ambienteTerminado.current = true;
                revisarMusica();
              }}
            />
          </>
        ) : null}
        <ControlSonido sonidoActivo={sonidoActivo} alAlternar={alternarSonido} />
      </div>
      <div className="portada-texto">
        <h1 id="titulo-portada" className="nombre">
          <span className="nombre-pila">
            <TextoGlitch>{nombres}</TextoGlitch>
          </span>{" "}
          <span className="salto">
            <TextoGlitch>{apellidos}</TextoGlitch>
          </span>
        </h1>
        <p className="rol">
          {persona.rol.slice(0, persona.rol.indexOf("IA agéntica"))}
          <TextoGlitch>IA agéntica</TextoGlitch>
          {persona.rol.slice(persona.rol.indexOf("IA agéntica") + "IA agéntica".length)}
        </p>
        <p className="resumen">
          <Texto valor={persona.resumen} />
        </p>
        <ul className="datos-clave">
          {datosClave.map((dato) => (
            <li key={dato.valor} className="dato-clave">
              <Icono nombre={dato.icono} tamano={16} clase="dato-clave-icono" />
              <span className="dato-clave-texto">
                <span className="dato-clave-valor">{dato.valor}</span>
                <span className="dato-clave-detalle">{dato.detalle}</span>
              </span>
            </li>
          ))}
        </ul>
        <ul className="acciones acciones-portada">
          <li>
            <a className="boton boton-principal" href="#proyectos">
              Ver proyectos
            </a>
          </li>
          {enlacesPersonales.map((enlace) => (
            <li key={enlace.etiqueta}>
              <EnlaceExterno url={enlace.url} marca={enlace.etiqueta} clase="boton boton-icono boton-compacto" sinFlecha>
                <span className="solo-lectores">{enlace.etiqueta}</span>
              </EnlaceExterno>
            </li>
          ))}
          <EnlaceCv compacto />
        </ul>
      </div>
      <div className="portada-consola">
        <Consola modo="compacta" entrada={entrada} alIr={alIr} alAbrirCompleta={alAbrirTerminal} />
      </div>
    </section>
  );
}
