# Muro — mayor fidelidad al mockup — 0.8.1

La revisión responde a la petición de basar aún más el Muro en «5. Comunidad Qimera_ Muro de Inspiración Punk.webp».

## Composición

Las columnas laterales ganan anchura respecto del centro. Los márgenes se reducen y la cabecera utiliza papel inclinado, trama, escultura, ojo y arquitectura de la referencia. La identidad y la navegación permanecen a la izquierda, con el gato y la cinta de cuadros debajo. A la derecha aparecen la tarjeta destacada, convocatorias, temas y el recorte arquitectónico.

Los recursos gráficos se muestran mediante recortes SVG del archivo del mockup, conservado sin modificar en assets/comunidad/muro-collage.webp. La interfaz, los títulos, las descripciones, los filtros y los controles siguen siendo contenido web. No se usa una captura completa como página.

Los filtros aparecen antes del cuadro de publicación. Este cuadro reúne avatar, texto, imagen y botón Publicar en una composición compacta. El desplegable «Opciones» conserva categoría y enlace. Búsqueda, orden y Proyectos están en el desplegable circular del Muro. Los controles mantienen sus etiquetas y funcionamiento con teclado. El aviso de prueba local sigue en la identidad y al final de la sección.

Las tarjetas tienen menos separación y una jerarquía más próxima a la referencia. El ejemplo de look combina la fotografía pública original completa con un detalle decorativo de la misma imagen. La ilustración del ejemplo de arte aparece junto al texto. Las imágenes que cargue el usuario mantienen su presentación completa. La tarjeta del archivo utiliza una presentación en rosa y negro, sin modificar su fotografía original.

## Alcance y verificación

Se añade community-mockup.css y se ajusta community.js. Los demás archivos JS/CSS existentes conservan sus hashes. Las 42 vistas de cuenta, incluidas las seis modalidades de Mi comunidad, se compararon con la revisión anterior y conservaron su HTML. Las funciones y los datos de community-store.js no cambian; las publicaciones locales, comentarios, guardados y propuestas permanecen intactos.

Pasaron 3591 comprobaciones automáticas, con sintaxis de 20 módulos y 330 referencias de recursos. Se validaron ocho vistas con contenido para comprobar IDs, etiquetas, formularios y destinos de los controles. La copia del mockup conserva exactamente los bytes del original de 1024 × 1536 px. El archivo independiente y el ZIP se regeneran con el nuevo estilo y recurso.

La conexión con el entorno se interrumpió después de las pruebas y se retomó para completar la entrega. La revisión visual en Chrome sigue pendiente: no hay una conexión de navegador disponible. Las comprobaciones de lógica y HTML no acreditan una inspección visual de escritorio o móvil.
