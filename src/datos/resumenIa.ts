export interface ConceptoIa {
  frase: string;
  resumen: string;
}

export const conceptosIa: readonly ConceptoIa[] = [
  {
    frase: "Yo decido qué se construye; los agentes me ayudan a llegar más rápido.",
    resumen: "Antes escribía cada línea a mano. Hoy me apoyo en la **IA agéntica**: yo decido qué se construye y por qué, y los agentes me ayudan a llegar más rápido.",
  },
  {
    frase: "Un agente puede equivocarse, igual que yo.",
    resumen: "Al principio dudaba de que un agente cometiera errores, pero yo también me equivoco a mano. Lo importante es **cómo se controla** el resultado.",
  },
  {
    frase: "Entorno configurado y pruebas en cada paso.",
    resumen: "Soy **más eficiente** sin soltar el control: en cada proyecto configuro MCP, skills, reglas, hooks y harness. Me apoyo en pruebas y **automatización**; este portafolio lo muestra.",
  },
  {
    frase: "El cambio da algo de temor, pero prefiero aprender desde dentro.",
    resumen: "Me fascina cómo cambia el desarrollo y, a la vez, me da algo de temor por el futuro laboral. Prefiero **adaptarme** aprendiendo desde dentro.",
  },
];

export const descripcionEscenaIa =
  "Ilustración: en el centro, yo y la especificación; cuatro agentes (Claude Code, Codex, OpenCode y Antigravity) orbitan rodeados de anillos de reglas, hooks, pruebas, skills, MCP y harness.";
