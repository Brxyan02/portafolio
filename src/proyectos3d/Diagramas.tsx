import { useEffect, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import { centroPhinix, cifrasRepositorio, modulosPhinix, pasosFlujo, resumenFlujo, resumenPhinix, textoFlujoGeneral } from "../datos/diagramas.ts";
import {
  INTERVALO_FLUJO,
  INTERVALO_PHINIX,
  disposicionFlujo,
  disposicionPhinix,
  fotogramasDeRuta,
  invertirRuta,
  puntaDeFlecha,
} from "./diagramas.ts";
import type { Punto, Rect } from "./diagramas.ts";
import { useMedidas, usePaso, useVisible } from "./useDiagrama.ts";
import "./diagramas.css";

interface Propiedades {
  reducido: boolean;
  activo: boolean;
}

interface FasePaquete {
  puntos: readonly Punto[];
  inicio: number;
  fin: number;
}

function estiloDe(rect: Rect): CSSProperties {
  return { left: rect.x, top: rect.y, width: rect.ancho, height: rect.alto };
}

function numeroDe(posicion: number): string {
  return String(posicion + 1).padStart(2, "0");
}

function Lineas({ ancho, alto, rutas, activa, flechas }: { ancho: number; alto: number; rutas: readonly (readonly Punto[])[]; activa: number; flechas: boolean }) {
  return (
    <svg className="diagrama-lineas" width={ancho} height={alto} viewBox={`0 0 ${String(ancho)} ${String(alto)}`}>
      {rutas.map((puntos, posicion) => {
        const cadena = puntos.map((punto) => `${String(punto.x)},${String(punto.y)}`).join(" ");
        const punta = flechas ? puntaDeFlecha(puntos, 8) : "";
        return (
          <g key={cadena} data-activa={posicion === activa}>
            <polyline className="diagrama-ruta" points={cadena} />
            {punta === "" ? null : <polygon className="diagrama-punta" points={punta} />}
            <polyline className="diagrama-ruta diagrama-ruta-activa" points={cadena} />
            {punta === "" ? null : <polygon className="diagrama-punta diagrama-punta-activa" points={punta} />}
          </g>
        );
      })}
    </svg>
  );
}

function Paquetes({ trayectos, intervalo, paso, corriendo }: { trayectos: readonly (readonly FasePaquete[])[]; intervalo: number; paso: number; corriendo: boolean }) {
  const raiz = useRef<HTMLDivElement>(null);
  const animaciones = useRef<Animation[]>([]);

  useEffect(() => {
    const contenedor = raiz.current;
    if (contenedor === null) return;
    const nodos = contenedor.querySelectorAll<HTMLElement>(`[data-trayecto="${String(paso)}"]`);
    const creadas = [...nodos].flatMap((nodo) => {
      const fase = trayectos.at(paso)?.at(Number(nodo.dataset.fase));
      if (fase === undefined) return [];
      return [
        nodo.animate(fotogramasDeRuta(fase.puntos).map(({ offset, transform, opacity }) => ({ offset, transform, opacity })), {
          duration: intervalo * (fase.fin - fase.inicio),
          delay: intervalo * fase.inicio,
          easing: "ease-in-out",
          fill: "both",
        }),
      ];
    });
    animaciones.current = creadas;
    return () => {
      for (const animacion of creadas) animacion.cancel();
    };
  }, [trayectos, intervalo, paso]);

  useEffect(() => {
    for (const animacion of animaciones.current) {
      if (corriendo && animacion.playState === "paused") animacion.play();
      if (!corriendo && animacion.playState === "running") animacion.pause();
    }
  }, [corriendo, trayectos, paso]);

  return (
    <div ref={raiz} className="diagrama-paquetes">
      {trayectos.flatMap((fases, posicion) =>
        fases.map((fase, indice) => {
          const origen = fase.puntos.at(0);
          return origen === undefined ? null : <span key={`${String(posicion)}-${String(indice)}`} className="paquete" data-trayecto={posicion} data-fase={indice} style={{ left: origen.x, top: origen.y }} />;
        }),
      )}
    </div>
  );
}

function IconoBaseDeDatos() {
  return (
    <svg className="diagrama-icono" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5.5" />
      <path d="M4.5 12v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V12" />
    </svg>
  );
}

export function DiagramaPhinix({ reducido, activo }: Propiedades) {
  const raiz = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const medidas = useMedidas(area);
  const visible = useVisible(raiz);
  const corriendo = activo && visible && !reducido;
  const paso = usePaso(modulosPhinix.length, INTERVALO_PHINIX, corriendo);
  const pasoVisible = reducido ? -1 : paso;
  const disposicion = useMemo(() => (medidas.ancho > 0 && medidas.alto > 0 ? disposicionPhinix(medidas.ancho, medidas.alto) : null), [medidas.ancho, medidas.alto]);
  const trayectos = useMemo<readonly (readonly FasePaquete[])[]>(
    () =>
      disposicion === null
        ? []
        : disposicion.rutas.map((ruta) => [
            { puntos: ruta, inicio: 0, fin: 0.45 },
            { puntos: invertirRuta(ruta), inicio: 0.5, fin: 0.95 },
          ]),
    [disposicion],
  );

  return (
    <div ref={raiz} className="diagrama" data-diagrama="phinix" data-reducido={reducido} data-pausado={!corriendo}>
      <div ref={area} className="diagrama-area">
        {disposicion === null ? null : (
          <div className="diagrama-lienzo" aria-hidden="true" data-orientacion={disposicion.orientacion}>
            <Lineas ancho={medidas.ancho} alto={medidas.alto} rutas={disposicion.rutas} activa={pasoVisible} flechas={false} />
            {modulosPhinix.map((modulo, posicion) => {
              const rect = disposicion.modulos.at(posicion);
              return rect === undefined ? null : (
                <div key={modulo.clave} className="diagrama-nodo" data-clave={modulo.clave} data-activo={posicion === pasoVisible} style={estiloDe(rect)}>
                  <div className="diagrama-cabecera">
                    <span className="diagrama-numero">{numeroDe(posicion)}</span>
                    <strong className="diagrama-titulo">{modulo.titulo}</strong>
                  </div>
                  <span className="diagrama-detalle">{modulo.detalle}</span>
                </div>
              );
            })}
            <div className="diagrama-nodo diagrama-centro" data-clave="centro" data-activo={pasoVisible >= 0} style={estiloDe(disposicion.centro)}>
              <IconoBaseDeDatos />
              <div className="diagrama-centro-texto">
                <strong className="diagrama-titulo">{centroPhinix.titulo}</strong>
                <span className="diagrama-detalle">{centroPhinix.detalle}</span>
              </div>
            </div>
            {reducido ? null : <Paquetes trayectos={trayectos} intervalo={INTERVALO_PHINIX} paso={paso} corriendo={corriendo} />}
          </div>
        )}
      </div>
      <p className="solo-lectores">{resumenPhinix}</p>
      <ol className="solo-lectores">
        {modulosPhinix.map((modulo) => (
          <li key={modulo.clave}>
            {modulo.titulo}: {modulo.detalle}. Se conecta con {centroPhinix.titulo}.
          </li>
        ))}
      </ol>
    </div>
  );
}

export function DiagramaFlujo({ reducido, activo }: Propiedades) {
  const raiz = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const medidas = useMedidas(area);
  const visible = useVisible(raiz);
  const corriendo = activo && visible && !reducido;
  const paso = usePaso(pasosFlujo.length, INTERVALO_FLUJO, corriendo);
  const pasoVisible = reducido ? -1 : paso;
  const disposicion = useMemo(() => (medidas.ancho > 0 && medidas.alto > 0 ? disposicionFlujo(medidas.ancho, medidas.alto) : null), [medidas.ancho, medidas.alto]);
  const trayectos = useMemo<readonly (readonly FasePaquete[])[]>(
    () => (disposicion === null ? [] : pasosFlujo.map((_, posicion) => (disposicion.rutas.at(posicion) === undefined ? [] : [{ puntos: disposicion.rutas.at(posicion) ?? [], inicio: 0.05, fin: 0.8 }]))),
    [disposicion],
  );
  const detalles = reducido ? [textoFlujoGeneral] : pasosFlujo.map((elemento) => elemento.detalle);
  const detalleActivo = reducido ? 0 : paso;

  return (
    <div ref={raiz} className="diagrama diagrama-con-cifras" data-diagrama="portafolio" data-reducido={reducido} data-pausado={!corriendo}>
      <div ref={area} className="diagrama-area">
        {disposicion === null ? null : (
          <div className="diagrama-lienzo" aria-hidden="true" data-orientacion={disposicion.orientacion} data-compacto={disposicion.compacto}>
            <Lineas ancho={medidas.ancho} alto={medidas.alto} rutas={disposicion.rutas} activa={pasoVisible} flechas />
            {pasosFlujo.map((elemento, posicion) => {
              const rect = disposicion.pasos.at(posicion);
              return rect === undefined ? null : (
                <div key={elemento.clave} className="diagrama-nodo" data-clave={elemento.clave} data-activo={posicion === pasoVisible} style={estiloDe(rect)}>
                  <div className="diagrama-cabecera">
                    <span className="diagrama-numero">{numeroDe(posicion)}</span>
                    <strong className="diagrama-titulo">{elemento.titulo}</strong>
                  </div>
                  {disposicion.compacto ? null : <span className="diagrama-detalle">{elemento.detalle}</span>}
                </div>
              );
            })}
            {disposicion.detalle === null ? null : (
              <div className="diagrama-panel" style={estiloDe(disposicion.detalle)}>
                {detalles.map((texto, posicion) => (
                  <p key={texto} className="diagrama-detalle" data-activo={posicion === detalleActivo}>
                    {texto}
                  </p>
                ))}
              </div>
            )}
            {reducido ? null : <Paquetes trayectos={trayectos} intervalo={INTERVALO_FLUJO} paso={paso} corriendo={corriendo} />}
          </div>
        )}
      </div>
      <p className="solo-lectores">{resumenFlujo}</p>
      <ol className="solo-lectores">
        {pasosFlujo.map((elemento) => (
          <li key={elemento.clave}>
            {elemento.titulo}: {elemento.detalle}.
          </li>
        ))}
      </ol>
      <ul className="diagrama-cifras">
        {cifrasRepositorio.map((cifra) => (
          <li key={cifra.clave} className="diagrama-cifra">
            <span className="solo-lectores">{cifra.lectura}</span>
            <strong aria-hidden="true">{cifra.valor}</strong>
            <span className="diagrama-etiqueta-larga" aria-hidden="true">
              {cifra.etiqueta}
            </span>
            <span className="diagrama-etiqueta-corta" aria-hidden="true">
              {cifra.etiquetaCorta}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
