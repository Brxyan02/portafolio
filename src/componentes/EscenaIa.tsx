import { useEffect, useRef } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { AGENTES, ANILLOS, VELOCIDAD_RAPIDA, arrastreAcotado, estaResaltada, inclinacionHaciaPuntero, suavizar } from "../utilidades/escenaIa.ts";
import type { ParteEscena } from "../utilidades/escenaIa.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { IconoTecnologia } from "./IconoTecnologia.tsx";
import "./ia.css";

interface Propiedades {
  partes: readonly ParteEscena[];
  rapido: boolean;
}

const caras = ["Yo", "Spec", "Yo", "Spec"] as const;

export default function EscenaIa({ partes, rapido }: Propiedades) {
  const reducido = useMovimientoReducido();
  const escena = useRef<HTMLDivElement>(null);
  const camara = useRef<HTMLDivElement>(null);
  const objetivo = useRef({ rx: 0, ry: 0, arrastre: 0 });
  const actual = useRef({ rx: 0, ry: 0 });
  const cuadro = useRef(0);
  const arrastrando = useRef<{ inicioX: number; arrastreInicial: number } | null>(null);

  function pintar() {
    cuadro.current = 0;
    const elemento = camara.current;
    if (elemento === null) return;
    const meta = { rx: objetivo.current.rx, ry: objetivo.current.ry + objetivo.current.arrastre };
    actual.current = { rx: suavizar(actual.current.rx, meta.rx), ry: suavizar(actual.current.ry, meta.ry) };
    elemento.style.transform = `rotateX(${actual.current.rx.toFixed(2)}deg) rotateY(${actual.current.ry.toFixed(2)}deg)`;
    if (actual.current.rx !== meta.rx || actual.current.ry !== meta.ry) cuadro.current = requestAnimationFrame(pintar);
  }

  function pedirCuadro() {
    if (cuadro.current === 0) cuadro.current = requestAnimationFrame(pintar);
  }

  function alMover(evento: PointerEvent<HTMLDivElement>) {
    const zona = escena.current;
    if (reducido || zona === null || evento.pointerType !== "mouse") return;
    if (arrastrando.current !== null) {
      objetivo.current.arrastre = arrastreAcotado(arrastrando.current.arrastreInicial, evento.clientX - arrastrando.current.inicioX);
    }
    const caja = zona.getBoundingClientRect();
    const inclinacion = inclinacionHaciaPuntero(evento.clientX - caja.left, evento.clientY - caja.top, caja.width, caja.height);
    objetivo.current.rx = inclinacion.rx;
    objetivo.current.ry = inclinacion.ry;
    pedirCuadro();
  }

  function alPresionar(evento: PointerEvent<HTMLDivElement>) {
    if (reducido || evento.pointerType !== "mouse" || evento.button !== 0) return;
    arrastrando.current = { inicioX: evento.clientX, arrastreInicial: objetivo.current.arrastre };
    evento.currentTarget.setPointerCapture(evento.pointerId);
    evento.currentTarget.dataset.arrastrando = "true";
  }

  function alSoltar(evento: PointerEvent<HTMLDivElement>) {
    arrastrando.current = null;
    delete evento.currentTarget.dataset.arrastrando;
  }

  function alSalir() {
    objetivo.current.rx = 0;
    objetivo.current.ry = 0;
    pedirCuadro();
  }

  useEffect(
    () => () => {
      cancelAnimationFrame(cuadro.current);
    },
    [],
  );

  useEffect(() => {
    const zona = escena.current;
    if (zona === null || reducido) return;
    let enPantalla = false;
    const sincronizar = () => {
      zona.dataset.pausa = String(!enPantalla || document.hidden);
    };
    sincronizar();
    const observador = new IntersectionObserver((registros) => {
      enPantalla = registros.some((registro) => registro.isIntersecting);
      sincronizar();
    });
    observador.observe(zona);
    document.addEventListener("visibilitychange", sincronizar);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", sincronizar);
    };
  }, [reducido]);

  useEffect(() => {
    const zona = escena.current;
    if (zona === null || reducido) return;
    for (const animacion of zona.getAnimations({ subtree: true })) {
      if (animacion instanceof CSSAnimation && /^(orbita|contra)/.test(animacion.animationName)) {
        animacion.playbackRate = rapido ? VELOCIDAD_RAPIDA : 1;
      }
    }
  }, [rapido, reducido]);

  return (
    <div
      ref={escena}
      className="escena-ia"
      aria-hidden="true"
      onPointerMove={alMover}
      onPointerDown={alPresionar}
      onPointerUp={alSoltar}
      onPointerCancel={alSoltar}
      onPointerLeave={alSalir}
    >
      <div ref={camara} className="escena-ia-camara">
        <div className="escena-ia-plano">
          <span className="escena-ia-resplandor" />
          {ANILLOS.map((anillo) => {
            const estilo = { "--r": `${String(anillo.radio)}px`, "--ang": `${String(anillo.angulo)}deg` } as CSSProperties;
            return (
              <div key={anillo.id} className="escena-ia-anillo" data-parte={anillo.id} data-activa={estaResaltada(partes, anillo.id)} style={estilo}>
                <span className="escena-ia-etiqueta">{anillo.etiqueta}</span>
              </div>
            );
          })}
          {AGENTES.map((agente, indice) => {
            const estilo = {
              "--r": `${String(agente.radio)}px`,
              "--ang": `${String(agente.angulo)}deg`,
              "--t": `${String(agente.duracion)}s`,
              "--retraso": `${String(indice * 0.7)}s`,
            } as CSSProperties;
            return (
              <div key={agente.nombre} className="escena-ia-orbita" data-parte={agente.parte} data-activa={estaResaltada(partes, agente.parte)} style={estilo}>
                <span className="escena-ia-linea" />
                <span className="escena-ia-nodo">
                  <IconoTecnologia nombre={agente.nombre} />
                </span>
              </div>
            );
          })}
          <div className="escena-ia-nucleo" data-parte="nucleo" data-activa={estaResaltada(partes, "nucleo")}>
            <div className="escena-ia-cubo">
              {caras.map((cara, indice) => (
                <span key={indice} className={`escena-ia-cara escena-ia-cara-${String(indice)}`}>
                  {cara}
                </span>
              ))}
              <span className="escena-ia-cara escena-ia-cara-4" />
              <span className="escena-ia-cara escena-ia-cara-5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
