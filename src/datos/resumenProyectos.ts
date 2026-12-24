export interface ResumenProyecto {
  linea: string;
  problema: string;
  solucion: string;
  resultado: string;
  etiquetaResultado: "Resultado" | "Estado";
  cifra?: { valor: number; etiqueta: string };
}

export const resumenesProyectos: Readonly<Record<string, ResumenProyecto>> = {
  baratazo: {
    linea: "POS con caja, descuentos y auditoría",
    problema: "Vender y **cerrar la caja** de una tienda de electrónica con orden.",
    solucion: "Caja con **pago mixto**, descuentos, **anulaciones auditadas** y reportes.",
    resultado: "Demo en línea con **pruebas automáticas** y CI en cada cambio.",
    etiquetaResultado: "Resultado",
    cifra: { valor: 133, etiqueta: "pruebas automáticas" },
  },
  lector: {
    linea: "Audiolibros con voz de IA",
    problema: "Los lectores de PDF **suenan robóticos** y leen encabezados y números de página.",
    solucion: "**Limpia el PDF** y lo narra con una **voz de IA** local.",
    resultado: "App Android **en desarrollo**; el audio se escucha sin el PC.",
    etiquetaResultado: "Estado",
  },
  astrotwin: {
    linea: "Bienestar de astronautas en misión",
    problema: "El **bienestar físico y mental** de astronautas en misiones largas es difícil de seguir.",
    solucion: "Una sola app: **signos vitales** en 3D, datos completos y plan diario.",
    resultado: "**En línea**, del NASA Space Apps Challenge 2026.",
    etiquetaResultado: "Estado",
  },
  andessur: {
    linea: "Sitio web y CMS para una ONG",
    problema: "La ONG no podía **actualizar su sitio** sin depender de un desarrollador.",
    solucion: "Sitio institucional y **CMS propio** con editor visual de páginas.",
    resultado: "**Sitio en línea**; práctica en curso desde abril de 2026.",
    etiquetaResultado: "Estado",
  },
  phinix: {
    linea: "ERP, app móvil y call logger",
    problema: "Ordenar **contratos, inventario, personal y llamadas**, y controlar al personal desde el celular.",
    solucion: "**ERP** interno, **app móvil** de control y **call logger**.",
    resultado: "Privado, en **producción interna**; código y datos privados por contrato.",
    etiquetaResultado: "Estado",
    cifra: { valor: 3, etiqueta: "sistemas en uno" },
  },
  portafolio: {
    linea: "Este sitio, hecho spec-first",
    problema: "Demostrar con un caso real cómo trabajo con agentes de IA sin **perder calidad**.",
    solucion: "**Spec-first**, lint estricto, hooks y CI, y pruebas unitarias y e2e.",
    resultado: "**En línea** en GitHub Pages, con presupuesto de peso verificado.",
    etiquetaResultado: "Resultado",
  },
};

export const PALABRAS_MAXIMAS_RESUMEN = 14;
