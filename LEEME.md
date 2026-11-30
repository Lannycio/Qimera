# Qimera - Comunidad, Revista y Colección

Abre **Abrir_Qimera.html** con doble clic y entra a **Comunidad** desde la navegación superior. Para gestionar tus aportes, entra a **Mi cuenta → Comunidad**. Si ya estaba abierto, recarga con Ctrl+F5. Todos los recursos están incluidos; Spotify requiere conexión.

## Revisión 0.9.3

Preparada la publicación en GitHub Pages para probarla desde el celular. Las rutas, imágenes, navegación y metadatos funcionan dentro de la subcarpeta de cualquier repositorio, cuyo nombre detecta GitHub Actions automáticamente. Se conserva la presentación actual del sitio.

Los pasos para subirlo están en **README.md**. Se agrega el flujo **Publicar Qimera** en `.github/workflows/pages.yml`. La carpeta local original se inicializó como repositorio Git en la rama `main`, sin commits, repositorio remoto ni publicación. Git ignora el HTML independiente pesado, la configuración local y la carpeta generada de publicación.

El enlace del teléfono estará disponible después de que publiques el repositorio y actives GitHub Pages. No se ha publicado una web desde esta sesión. Los servicios reales de cuentas, pagos y comentarios siguen pendientes.

## Revisión 0.9.2

Para comprobar esta corrección, extrae la carpeta completa y abre **Abrir_Qimera_0.9.2.html**. Este acceso entra directamente al Muro usando los archivos actualizados que lo acompañan. El acceso habitual Abrir_Qimera.html se conserva.

Se corrige el empaquetado del HTML independiente en Windows: quedaban una etiqueta base dirigida a la raíz y 22 referencias duplicadas a scripts externos porque la eliminación no contemplaba los finales de línea CRLF. Ahora el archivo contiene únicamente sus 22 módulos integrados y no conserva esa base. La navegación local usa además la dirección completa del archivo abierto al cambiar de artículo, evitando depender de una base equivocada.

La nueva prueba reproduce el fallo anterior como SecurityError al pulsar el enlace y confirma la apertura de los tres artículos tras la corrección. Pasaron 4220 comprobaciones automáticas. El empaquetado verifica también la sintaxis de los módulos dentro del HTML generado. No se han modificado el diseño, los textos ni las imágenes. No hubo control de un navegador real disponible en esta sesión; se solicitó la dirección de la copia abierta por el usuario para contrastarla.

Detalles: docs/revision-clic-articulos.md.

## Revisión 0.9.1

«Leer artículo», el título y la imagen de cada entrada oficial abren una página de lectura amplia dentro de Comunidad. El artículo aparece directamente bajo la navegación del sitio, en una ventana de hasta 1120 px, sin repetir la gran cabecera ni las columnas laterales del Muro. Se conservan los textos completos del Word, las fotografías, las categorías y los metadatos.

«Comentarios» lleva a la conversación al final del artículo. «Volver al Muro» permite recuperar la posición anterior; el botón Atrás del navegador también funciona. Se han comprobado los clics reales del controlador de navegación, los tres artículos, los enlaces directos y el historial tanto en archivos locales como en HTTP y en la versión HTML independiente. La comprobación utiliza el código completo de la aplicación en un entorno simulado; la revisión visual en navegador sigue pendiente.

Detalles: docs/revision-lector-comunidad.md.

## Revisión 0.9.0

El Muro incorpora tres publicaciones oficiales de Qimera desde **OPR IA Encargo 3(1).docx**: revistas impresas, moda e identidad, y accesorios y estilo personal. Cada entrada tiene título completo, bajada, categoría, autor, fecha del 29 de noviembre de 2026 y acceso al artículo y a sus comentarios. Se conservan las cuatro muestras editoriales existentes y la presentación actual del perfil.

Las vistas individuales incluyen todos los párrafos, los cuatro encabezados H2 y la pregunta final de cada texto. El contenido también está presente en el HTML estático, con los títulos y descripciones SEO originales, URL descriptiva, palabras clave, ALT, Open Graph y datos estructurados BlogPosting. Las imágenes proceden del archivo existente: el Word no contenía fotografías. Las descripciones ALT se ajustan a las imágenes utilizadas.

Para editar el contenido: `content/community-articles.json`; después ejecutar `npm run articles` y `npm run package`. Los comentarios y guardados siguen siendo locales, como en la versión anterior. La indexación requiere publicar la carpeta `dist` en un alojamiento que sirva sus rutas estáticas. No se ha publicado una nueva web.

Pasaron 4080 comprobaciones automáticas. La revisión visual en navegador sigue pendiente. Detalles: docs/revision-articulos-comunidad.md.

## Revisión 0.8.2

La tarjeta de perfil del Muro recupera su presentación anterior: foto personal o avatar original, con el marco correspondiente cuando la cuenta es suscriptora. Se conserva la información del perfil. La publicación de ejemplo de la ilustración se elimina del Muro y de su enlace individual.

Se mantiene el resto de la composición. Pasaron 3573 comprobaciones automáticas. La revisión visual en Chrome sigue pendiente. Detalles: docs/revision-perfil-muro.md.

## Revisión 0.8.1

El Muro se acerca más al mockup 5: laterales con mayor presencia, cabecera con los recortes gráficos de la referencia, filtros antes del cuadro de publicación, formulario compacto y paneles de archivo, convocatorias y temas. El ejemplo de look combina la fotografía completa con un detalle; el ejemplo de arte coloca la ilustración junto al texto.

«Opciones» despliega categoría y enlace en el cuadro de publicación. El botón circular junto a los filtros abre búsqueda, orden y la categoría Proyectos. Se mantienen las publicaciones, imágenes, comentarios, guardados y perfiles que ya funcionaban.

Pasaron 3591 comprobaciones automáticas y la validación estructural de ocho vistas. Las 42 vistas de cuenta comparadas conservan su HTML. La revisión visual en Chrome sigue pendiente. Detalles: docs/revision-muro-mockup.md.

## Revisión 0.8.0

Comunidad sigue los mockups 5 y 6.2: cabecera de collage, navegación lateral, Muro central y paneles del archivo, convocatorias y etiquetas. En móvil los bloques se reorganizan para conservar la lectura.

- Muro con categorías, búsqueda por texto o etiqueta, orden y más publicaciones. Las cinco muestras están identificadas como ejemplos editoriales; no se atribuyen a personas reales.
- Publicaciones propias con texto, una imagen JPG/PNG/WebP de hasta 1 MB y enlace opcional. Se pueden editar y eliminar. Las fotografías se muestran completas.
- Me inspira, comentarios editables, eliminación confirmada y guardados del Muro, separados de las prendas guardadas. Perfiles públicos sin seguidores.
- Mi comunidad permite gestionar publicaciones, comentarios y borradores de propuestas, y muestra la actividad real de esta prueba. Las propuestas no se envían; no hay convocatorias abiertas confirmadas.
- Participar no requiere una suscripción. Los aportes se guardan solo en este navegador y no se comparten con otras personas. Las cuentas y publicaciones reales todavía no están conectadas.

Pasaron 3589 comprobaciones automáticas y la validación estructural de ocho vistas con contenido. Se conservan el perfil, el carrito, los planes y los accesos de las demás secciones. La revisión visual en Chrome sigue pendiente. Detalles: docs/revision-comunidad.md.

## Revisión 0.7.1

El sello «Aprobado por Qimera · Exclusivo» se rediseña como una etiqueta horizontal de papel, con un lazo dibujado y una pequeña cinta de cuadros. Utiliza el logo original de Qimera y texto web para mantener la lectura al cambiar de tamaño. En el resumen ocupa menos alto; en Suscripción aumenta su ancho para que no quede diminuto. Solo aparece para suscriptores.

Se conserva el marco de la foto, la composición de las páginas, los botones y las condiciones de suscripción. Pasaron 3271 comprobaciones automáticas. La revisión visual del sello dentro de Chrome sigue pendiente. Detalles: docs/revision-sello.md.

## Revisión 0.7.0

Mi cuenta → Suscripción sigue los mockups originales 6.3 y 6.4: título sobre papel rosa y collage del gato; beneficios junto a los planes Mensual y Anual; y, al estar suscrito, tarjeta rosa del plan activo con gestión, cancelación y beneficios al costado. En pantallas pequeñas los bloques se apilan para mantener la lectura.

Premium y Coleccionista tienen un apartado propio como ediciones con extra físico. Se conservan los precios y las condiciones acordadas, las confirmaciones y el estado del perfil. El precio anual y su descuento siguen por confirmar. No se inventan fechas de renovación. Los textos y controles son contenido web editable. Detalles: docs/revision-suscripcion.md.

Pasaron 3270 comprobaciones automáticas, incluidas la elección y cancelación de las cuatro modalidades y la conservación del perfil, guardados y carrito. La revisión visual de esta vista en Chrome sigue pendiente.

## Revisión 0.6.3

La fotografía de Macarena se muestra completa, con alto automático y su proporción original, sin recortar la cabeza, el vestido ni los zapatos. Se conserva el archivo original.

Se mantienen los cambios de la revisión 0.6.2:

El sello del suscriptor crece un 50 % en escritorio, con tamaños adaptados a tablet y móvil. El título «Entrevista» aumenta y se centra verticalmente en la franja rosa del papel, reservando espacio para la estrella del recurso.

El Instagram de Macarena es @maca.negra. Su ficha mantiene el rol de Modelaje e incorpora un retrato editorial y tres fotos de la sesión de Yui Chan Store. El archivo completo conserva el acceso de suscripción y permite ampliar cada foto. Detalles: docs/revision-macarena.md.

Se mantienen los recursos incorporados en la revisión 0.6.1:

El extracto de cada marca utiliza el papel rasgado suministrado, con texto y autor editables. La foto del suscriptor utiliza el marco rosa con lazo. La pegatina grande «Aprobado por Qimera · Exclusivo» reemplaza el sello circular, según la aclaración del usuario. Los tres recursos conservan sus píxeles y transparencia originales. Detalles: docs/revision-recursos-perfil.md.

Se mantienen los cambios de la revisión 0.6.0:

- Colección utiliza los nombres, descripciones y precios impresos en Qimera#00, folios 43–46. Los dos Poleron Q se distinguen como Rosa y Negro. Se conservan enlaces, guardados y carrito.
- Las cinco marcas incluyen un extracto textual de la revista en una tarjeta de papel, con autor y edición. La lectura completa y sus fotografías adicionales mantienen el acceso por suscripción. Kony Vera sigue en preparación.
- El lateral de Colaboradores permite seleccionar la edición. Por ahora solo existe Qimera#00. La franja negra final llega a los bordes y queda debajo del listado y del lateral.
- Los lazos, perlas, estrellas dibujadas y encajes con fondo incorporado se presentan con filtros de transparencia. Se conservan sus archivos, tamaños, posiciones y las diagramaciones de Revista y Entrevistas.
- Mi cuenta parte de los mockups 6–6.4: resumen, pedidos, guardados, suscripción, comunidad y ajustes. Permite editar nombre, usuario, presentación y foto. Los suscritos muestran marco y sello; el perfil base no los tiene.
- El resumen usa los guardados y el carrito existentes. No se inventan pedidos, publicaciones ni fechas de renovación. Comunidad conserva una base vacía para conectar la actividad futura.
- Las modalidades permiten probar el perfil y volver a una cuenta sin suscripción desde aquí mismo. Premium y Coleccionista incluyen un mes y luego se renuevan a Estándar Mensual por $15.000 CLP/mes. El precio anual y su porcentaje de descuento siguen pendientes.

Se conserva la tipografía aprobada de los botones. La revisión de algunos títulos queda para después. La suscripción es opcional y el Muro Qimera es gratuito.

El perfil, las fotos, los guardados y el carrito son una demostración local conservada en este navegador. No se crean cuentas reales, no se envían propuestas y no se habilitan compras ni cobros. Tallas y disponibilidad siguen pendientes.

La revisión 0.6.3 pasó 3221 comprobaciones automáticas de código y contenido. Detalles: docs/revision-macarena.md.

Código separado: dist. scripts/check.mjs verifica rutas, contenido y acceso. scripts/package.mjs actualiza el archivo independiente. Con Node.js puedes ejecutar node server.mjs y abrir http://127.0.0.1:4173.
