# Escala tipográfica

Una sola escala en variables CSS (`src/diseno/diseno.css`, `:root`). Los estilos usan estas variables; no se escriben tamaños sueltos.

## Texto

| Variable | Valor | Uso |
| --- | --- | --- |
| `--texto-cuerpo` | 17 px | Párrafos, listas, tarjetas, paneles y consola. |
| `--texto-lead` | 20 px | Solo el primer párrafo destacado de una sección. Nunca pasa de 21 px. |
| `--texto-pequeno` | 15 px | Notas, metadatos y pies de imagen. |
| `--texto-etiqueta` | 13 px | Etiquetas en mono, fichas y contadores. Nunca baja de 12 px. |

El texto de lectura no baja de 16 px. Solo las etiquetas en mayúsculas y los metadatos usan los dos niveles menores.

## Títulos

| Variable | Valor | Uso |
| --- | --- | --- |
| `--titulo-hero` | 36 a 68 px | Nombre de la portada y de la pantalla de entrada. |
| `--titulo-seccion` | 32 a 56 px | Cabecera de cada sección y el titular «Hablemos.» de Contacto. |
| `--titulo-sub` | 22 a 30 px | Subsecciones, tarjetas, paneles y nombre del proyecto. |

El énfasis de un titular se logra con color o degradado, no con tamaño.

## Fuentes

- Títulos y etiquetas: JetBrains Mono.
- Lectura: Space Grotesk.

## Verificación

`tests/e2e/tipografia.spec.ts` mide el tamaño computado de los párrafos de cada sección: los de lectura largos no bajan de 16 px y ningún párrafo pasa de 22 px. También comprueba que «Hablemos.» no supera 1,15 veces el título de sección.
