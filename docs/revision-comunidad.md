# Comunidad — 0.8.0

La sección se basa en «5. Comunidad Qimera_ Muro de Inspiración Punk.webp» y «6.2 Perfil de usuario Qimera - Comunidad.webp», proporcionados en 01_Mockups. Usa la paleta, los botones y los recursos existentes de Qimera. La composición reúne cabecera editorial con gato, papel y trama; lateral de cuenta y navegación; Muro central; y paneles del archivo, convocatorias y etiquetas. Se adapta a dos columnas y después a una en pantallas pequeñas.

## Experiencia disponible

El Muro permite filtrar Todo, Looks, Arte, Referentes, Conversación y Proyectos; buscar texto y etiquetas; ordenar; y cargar más publicaciones. Las cinco muestras usan perfiles neutrales y se identifican como ejemplos editoriales. No se inventan seguidores, comentarios de otras personas ni cantidades de interacción.

Con una cuenta de prueba, incluso sin suscripción, se pueden crear publicaciones con texto de hasta 1500 caracteres, una imagen de hasta 1 MB y un enlace HTTP/HTTPS opcional. La imagen tiene descripción y vista previa completa. Se admiten JPG, PNG y WebP, con validación del archivo. Las publicaciones propias se editan o eliminan mediante confirmación.

Me inspira y los guardados se conservan por publicación. Los guardados del Muro se almacenan aparte de las prendas. Los comentarios admiten edición y eliminación. Eliminar una publicación propia también elimina sus comentarios y sus referencias de guardado e interacción, para evitar registros huérfanos.

Los perfiles públicos muestran nombre, usuario, presentación y publicaciones; no tienen seguidores ni botón para seguir. El perfil propio utiliza los datos de Mi cuenta y el marco ya aprobado cuando corresponde a un suscriptor. No expone pedidos ni datos del carrito.

Mi cuenta → Comunidad sigue el segundo mockup: tres ventanas para publicaciones, comentarios y participaciones; historial de actividad; y acceso al Muro. Muestra las operaciones realizadas en esta prueba. Las propuestas se conservan como borradores explícitamente no enviados; las fechas y condiciones de próximas convocatorias no están confirmadas. Normas de la comunidad contiene orientaciones para una convivencia respetuosa y distingue las condiciones futuras del servicio.

## Persistencia y alcance

community-store.js usa qimera-community-v1 en el almacenamiento del navegador. Las escrituras se validan y se realizan antes de modificar el estado en memoria. Un error de almacenamiento conserva los datos y el borrador. Los archivos rechazados y las lecturas atrasadas no sustituyen la última imagen válida. Los cambios de modalidad no borran aportes ni afectan al carrito, guardados de prendas o perfil. Restablecer toda la prueba también borra la actividad del Muro.

Las interacciones requieren cuenta, pero no suscripción. En producción se mantienen como muestras de lectura mientras no exista el servicio de cuentas. No se crean usuarios, no se transfieren archivos ni se publican aportes en un servidor. Los enlaces propios solo pueden resolver sus registros en el navegador donde están guardados.

Los módulos nuevos son community-data.js, community-store.js, community.js y community.css. app.js conecta rutas y eventos; account.js conecta la vista de Mi comunidad. Los demás archivos JS/CSS existentes conservan sus hashes. La vista previa de Comunidad del Inicio conserva su implementación anterior. No se alteran Revista, Entrevistas, Colección, Colaboradores, el sello aprobado ni las condiciones de suscripción.

## Verificación

node scripts/check.mjs pasó 3589 comprobaciones y verificó sintaxis de 20 módulos, las rutas y 329 referencias de recursos. Las pruebas de Comunidad cubren los seis estados de acceso, usuario gratuito, propiedad de publicaciones, comentarios, propuestas, persistencia independiente, rechazo de enlaces y archivos inválidos, escape de texto, datos almacenados manipulados, recuperación ante cuota agotada, confirmación de eliminación y lecturas de imagen atrasadas. Ocho vistas con contenido se validaron con un analizador HTML: IDs únicos, etiquetas de formulario, ausencia de formularios anidados y destinos de aria-controls.

El archivo independiente y el ZIP incluyen los nuevos módulos y las rutas estáticas. La revisión visual de escritorio y móvil en Chrome está pendiente: no hay conexión de navegador en esta sesión. La validación de HTML y las pruebas de lógica no sustituyen esa revisión visual.
