# Alcance

Portafolio personal de una sola página en español para postulaciones a prácticas de desarrollo de software e IA.

## Secciones

1. Portada: nombre, rol, avatar, enlaces a GitHub y LinkedIn y botón de CV.
2. Sobre mí: formación y enfoque.
3. Tecnologías: franjas de lenguajes y herramientas, con una franja en movimiento.
4. Proyectos: Baratazo POS (demo en vivo y repositorio), otros repositorios públicos.
5. Experiencia y hackatones.
6. Contacto: solo GitHub y LinkedIn.

## Criterios de aceptación

- El contenido se lee y navega sin JavaScript de animación.
- Con movimiento reducido no hay animación; se muestra la imagen estática.
- Las animaciones solo usan `transform` y `opacity` y se pueden interrumpir.
- Presupuesto: JS inicial ≤ 120 KB gz, CSS ≤ 30 KB gz, imagen del avatar ≤ 400 KB, fuentes ≤ 100 KB.
- Sin desbordamiento horizontal en celular y escritorio.
- Sin saltos de diseño al cargar fuentes e imágenes.
- Contraste y foco visible conformes a WCAG 2.2 AA.
- Sin teléfono ni correo publicados.
- Sin nombres de clientes ni de empresas privadas.

## Avatar

Imagen de cuerpo completo generada con IA: terno negro y rostro del dueño. Se exporta a WebP con fondo transparente en `public/imagenes/avatar.webp`. La foto original vive en `referencias/` y no se sube al repositorio.

Animación: respiración sutil, seguimiento suave del puntero con desplazamiento mínimo y un foco de luz detrás. Opcional: un clip corto en `public/video/avatar.webm` (≤ 1 MB) que se omite con movimiento reducido o conexión lenta.

## Visual

- Tema oscuro verde tecnológico.
- Títulos en fuente pixelada autoalojada (Pixelify Sans); texto en JetBrains Mono.
- Franjas de tecnologías como chips y barras de nivel, con una marquesina que se detiene con movimiento reducido.
- Referencia visual: `referencias/video-inspiracion.mp4` (no se sube).

## Despliegue

Sitio estático en GitHub Pages desde la rama `main`, publicado por un workflow después de que pase la verificación.
