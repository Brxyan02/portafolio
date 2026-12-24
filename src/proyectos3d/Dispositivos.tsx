import { AnimatePresence, m, useAnimationControls } from "motion/react";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { Captura } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { anguloDeCarrusel, esMovil, pasoDeCarrusel, radioDeCarrusel } from "./escena3d.ts";

const curva = [0.22, 1, 0.36, 1] as const;

const deslizar = {
  entrar: (direccion: number) => ({ y: `${String(direccion * 100)}%`, opacity: 0 }),
  centro: { y: "0%", opacity: 1 },
  salir: (direccion: number) => ({ y: `${String(direccion * -35)}%`, opacity: 0 }),
};

const voltear = {
  entrar: (direccion: number) => ({ rotateY: direccion * 62, opacity: 0 }),
  centro: { rotateY: 0, opacity: 1 },
  salir: (direccion: number) => ({ rotateY: direccion * -62, opacity: 0 }),
};

const planas = {
  entrar: { opacity: 0 },
  centro: { opacity: 1 },
  salir: { opacity: 0 },
};

function imagen(captura: Captura, clase: string, descrita = false) {
  return <img className={clase} src={rutaPublica(captura.src)} alt={descrita ? captura.alt : ""} width={captura.ancho} height={captura.alto} decoding="async" draggable={false} />;
}

function useGiro(indice: number, reducido: boolean) {
  const controles = useAnimationControls();
  const previo = useRef(indice);
  useEffect(() => {
    if (previo.current === indice) return;
    previo.current = indice;
    if (reducido) return;
    void controles.start({ rotateY: [null, -25, 0], transition: { duration: 0.85, ease: "easeInOut" } });
  }, [indice, reducido, controles]);
  return controles;
}

interface PropiedadesTelefono {
  captura: Captura;
  indice: number;
  direccion: number;
  reducido: boolean;
  siguiente?: Captura | undefined;
  clase?: string;
  girar?: boolean;
}

export function Telefono({ captura, indice, direccion, reducido, siguiente, clase = "", girar = true }: PropiedadesTelefono) {
  const giro = useGiro(girar ? indice : -1, reducido);
  const ajuste = captura.alto / captura.ancho > 1.6 ? "cubre" : "contiene";
  return (
    <div className={`tel-conjunto ${clase}`}>
      {siguiente === undefined ? null : (
        <div className="tel tel-atras" aria-hidden="true">
          <div className="tel-cuerpo">
            <div className="tel-pantalla">{imagen(siguiente, `tel-imagen tel-${esMovil(siguiente) && siguiente.alto / siguiente.ancho > 1.6 ? "cubre" : "contiene"}`)}</div>
          </div>
        </div>
      )}
      <m.div className="tel tel-frente" animate={giro}>
        <div className="tel-cuerpo">
          <span className="tel-muesca" aria-hidden="true" />
          <div className="tel-pantalla">
            <AnimatePresence mode="popLayout" custom={direccion} initial={false}>
              <m.div
                key={captura.src}
                className="tel-capa"
                custom={direccion}
                variants={reducido ? planas : deslizar}
                initial="entrar"
                animate="centro"
                exit="salir"
                transition={{ duration: reducido ? 0 : 0.62, ease: curva }}
              >
                {imagen(captura, `tel-imagen tel-${ajuste}`, girar)}
              </m.div>
            </AnimatePresence>
          </div>
          <span className="tel-reflejo" aria-hidden="true" />
        </div>
        <span className="tel-sombra" aria-hidden="true" />
      </m.div>
    </div>
  );
}

interface PropiedadesPantalla {
  captura: Captura;
  direccion: number;
  reducido: boolean;
}

function PantallaVolteo({ captura, direccion, reducido }: PropiedadesPantalla) {
  return (
    <div className="volteo">
      <AnimatePresence mode="popLayout" custom={direccion} initial={false}>
        <m.div
          key={captura.src}
          className="volteo-capa"
          custom={direccion}
          variants={reducido ? planas : voltear}
          initial="entrar"
          animate="centro"
          exit="salir"
          transition={{ duration: reducido ? 0 : 0.7, ease: curva }}
        >
          {imagen(captura, "volteo-imagen", true)}
        </m.div>
      </AnimatePresence>
    </div>
  );
}

export function Laptop({ captura, direccion, reducido }: PropiedadesPantalla) {
  return (
    <div className="lap">
      <m.div className="lap-tapa" initial={reducido ? false : { rotateX: -90 }} animate={{ rotateX: 4 }} transition={{ duration: reducido ? 0 : 1.1, ease: curva }}>
        <div className="lap-marco">
          <span className="lap-camara" aria-hidden="true" />
          <PantallaVolteo captura={captura} direccion={direccion} reducido={reducido} />
          <span className="lap-reflejo" aria-hidden="true" />
        </div>
      </m.div>
      <div className="lap-base" aria-hidden="true">
        <span className="lap-teclas" />
        <span className="lap-trackpad" />
      </div>
    </div>
  );
}

export function Navegador({ capturas, indice, solo = false }: { capturas: readonly Captura[]; indice: number; solo?: boolean }) {
  const total = capturas.length;
  return (
    <div className="nav3d" data-solo={solo}>
      <div className="nav3d-barra" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="nav3d-url" />
      </div>
      <div className="nav3d-ventana">
        <div className="nav3d-tira" style={{ transform: `translateY(${String(-(indice / Math.max(total, 1)) * 100)}%)`, height: `${String(total * 100)}%` }}>
          {capturas.map((captura, posicion) => (
            <div key={captura.src} className="nav3d-hoja" data-actual={posicion === indice}>
              {imagen(captura, "nav3d-imagen", posicion === indice)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CarruselCurvo({ capturas, indice, reducido }: { capturas: readonly Captura[]; indice: number; reducido: boolean }) {
  const total = capturas.length;
  const paso = pasoDeCarrusel(total);
  const radio = radioDeCarrusel(1, total);
  return (
    <div className="carrusel3d" style={{ "--radio": radio } as CSSProperties}>
      <div className="carrusel3d-anillo" style={{ transform: `translateZ(calc(var(--panel) * ${String(-radio)})) rotateY(${String(anguloDeCarrusel(indice, total))}deg)`, transition: reducido ? "none" : undefined }}>
        {capturas.map((captura, posicion) => (
          <div key={captura.src} className="carrusel3d-panel" data-actual={posicion === indice} style={{ transform: `rotateY(${String(posicion * paso)}deg) translateZ(calc(var(--panel) * ${String(radio)}))` }}>
            {imagen(captura, "carrusel3d-imagen", posicion === indice)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Planeta() {
  return (
    <div className="planeta" aria-hidden="true">
      <span className="planeta-esfera" />
      <span className="planeta-anillo planeta-anillo-a" />
      <span className="planeta-anillo planeta-anillo-b" />
      <span className="planeta-orbita planeta-orbita-a">
        <span className="satelite" />
      </span>
      <span className="planeta-orbita planeta-orbita-b">
        <span className="satelite satelite-menor" />
      </span>
    </div>
  );
}
