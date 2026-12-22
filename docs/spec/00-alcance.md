# Alcance

Portafolio personal de una sola página en español para postulaciones a prácticas de desarrollo de software e IA.

## Secciones

1. Portada: nombre, rol, avatar en video, enlaces a GitHub y LinkedIn.
2. Sobre mí: formación y enfoque.
3. Tecnologías: franjas en movimiento y grupos por área.
4. IA agéntica: herramientas y forma de trabajo.
5. Proyectos: Baratazo (repositorio), otros repositorios públicos con su demo si existe.
6. Experiencia y hackatones.
7. Formación y certificaciones.
8. Contacto: solo GitHub y LinkedIn.

## Criterios de aceptación

- El contenido se lee y navega sin JavaScript de animación.
- Con movimiento reducido no hay animación; se muestra la imagen estática.
- Las animaciones solo usan `transform` y `opacity` y se pueden interrumpir.
- Presupuesto: JS inicial ≤ 120 KB gz, CSS ≤ 30 KB gz, imagen ≤ 400 KB, fuentes ≤ 100 KB, video ≤ 1 MB, audio ≤ 200 KB.
- El audio es opcional: empieza apagado, se activa con un botón visible y accesible, y no se descarga hasta que se pide.
- Sin desbordamiento horizontal en celular y escritorio.
- Sin saltos de diseño al cargar fuentes e imágenes.
- Contraste y foco visible conformes a WCAG 2.2 AA.
- Sin teléfono ni correo publicados.
- Sin nombres de clientes ni de empresas privadas.

## Avatar

Video de 10 segundos generado con IA: la persona, de terno negro y con el rostro del dueño, aparece al fondo bajo un foco de luz, camina hacia la cámara y cruza los brazos. Se reproduce una vez al cargar, sin sonido, y queda en el último cuadro.

- Archivos: `public/video/avatar.webm` y `avatar.mp4`, póster de inicio `public/imagenes/avatar-inicio.webp` e imagen final `avatar-final.webp`.
- Con movimiento reducido, o si el video falla, se muestra solo la imagen final.
- Botón "Activar sonido": reinicia la animación con el audio `public/audio/ambiente.m4a`. Apagado por defecto.
- La foto original, el video fuente y la referencia visual viven en `referencias/` y no se suben.

## Visual

- Tema oscuro verde tecnológico.
- Títulos grandes en fuente pixelada autoalojada (Pixelify Sans); subtítulos y texto en JetBrains Mono.
- Franjas de tecnologías como fichas, con una marquesina decorativa que se detiene con movimiento reducido y al pasar el puntero.
- Referencia visual: `referencias/video-inspiracion.mp4` (no se sube).

## Despliegue

Sitio estático en GitHub Pages desde la rama `main`, publicado por un workflow después de que pase la verificación.
