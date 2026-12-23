# Alcance

Portafolio personal de una sola página en español para postulaciones a prácticas de desarrollo de software e IA.

## Secciones

El orden y su razón están en `docs/decisiones/orden-de-secciones.md`.

1. Portada: nombre, rol, resumen con prueba, tres cifras, avatar en video, «Ver proyectos», GitHub, LinkedIn y «Descargar CV» (solo si el PDF existe).
2. Proyectos: Baratazo, Lector Filósofo, ONG AndesSur, Phinix SAC y este portafolio; cada uno con problema, qué hace, stack, estado y enlaces; capturas opcionales o una ilustración animada propia.
3. Experiencia: Phinix SAC, ONG AndesSur y otras experiencias plegables.
4. IA agéntica: cuatro bloques en primera persona, flujo spec → agente → pruebas → revisión y herramientas.
5. Tecnologías: franjas en movimiento y grupos por área.
6. Hackatones y logros: tarjeta destacada del 1.er puesto en el Impact Startup Competition UNSA y el resto de hackatones.
7. Formación y certificaciones, con congresos y foros.
8. Sobre mí: por qué me gusta el desarrollo, trayectoria en línea de tiempo y cómo trabajo hoy.
9. Contacto: solo GitHub y LinkedIn.

## Criterios de aceptación

- El contenido se lee y navega sin JavaScript de animación.
- Con movimiento reducido no hay animación; se muestra la imagen estática.
- Las animaciones solo usan `transform` y `opacity` y se pueden interrumpir.
- Presupuesto: JS inicial ≤ 120 KB gz, CSS ≤ 30 KB gz, imagen ≤ 400 KB, fuentes ≤ 140 KB, video ≤ 1 MB, audio ≤ 200 KB.
- El audio es opcional: empieza apagado, se activa con un botón visible y accesible, y no se descarga hasta que se pide.
- Sin desbordamiento horizontal en celular y escritorio.
- Sin saltos de diseño al cargar fuentes e imágenes.
- Contraste y foco visible conformes a WCAG 2.2 AA.
- Sin teléfono ni correo publicados.
- Se pueden nombrar «Phinix SAC» y «ONG AndesSur» con descripciones de alto nivel; sin datos privados, contactos ni capturas de sus sistemas.
- El logro del ISC usa el afiche oficial «Primer puesto TECHNOVITA» (`public/imagenes/hackaton-isc-primer-puesto.webp`), sin nombres de personas.
- Presupuesto aparte: JS de animaciones (Motion) ≤ 30 KB gz y JS de ilustraciones ≤ 25 KB gz, ambos cargados de forma diferida.

## Avatar

Video de 10 segundos generado con IA: la persona, de terno negro y con el rostro del dueño, aparece al fondo bajo un foco de luz, camina hacia la cámara y cruza los brazos. Se reproduce una vez al cargar, sin sonido, y queda en el último cuadro.

- Archivos: `public/video/avatar.webm` y `avatar.mp4`, póster de inicio `public/imagenes/avatar-inicio.webp` e imagen final `avatar-final.webp`.
- Con movimiento reducido, o si el video falla, se muestra solo la imagen final.
- Botón "Activar sonido": reinicia la animación con el audio `public/audio/ambiente.m4a`. Apagado por defecto.
- La foto original, el video fuente y la referencia visual viven en `referencias/` y no se suben.

## Visual

- Tema oscuro verde tecnológico.
- Tipografía de consola: JetBrains Mono (400, 600, 700) para títulos, navegación, etiquetas, chips, tarjetas y terminal; Inter solo en párrafos largos de lectura. Títulos de sección con prefijo de terminal.
- Franjas de tecnologías como fichas, con una marquesina decorativa que se detiene con movimiento reducido y al pasar el puntero.
- Referencia visual: `referencias/video-inspiracion.mp4` (no se sube).

## Despliegue

Sitio estático en GitHub Pages desde la rama `main`, publicado por un workflow después de que pase la verificación.
