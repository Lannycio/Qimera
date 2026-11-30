# Lectura amplia dentro de Comunidad · 0.9.1

La versión anterior mostraba el artículo completo en la misma columna estrecha del Muro, bajo su gran cabecera. La navegación podía cambiar de URL sin que la presentación se distinguiera claramente de la publicación resumida.

Las tres entradas oficiales abren ahora una página de lectura propia, amplia, dentro de Comunidad. Se conserva la navegación superior del sitio y la identidad de ventanas, papel, texturas, colores y tipografías de Qimera. El título del artículo aparece al inicio; su ventana tiene un ancho máximo de 1120 px y el cuerpo usa una medida legible para textos largos. Esta vista no incluye la cabecera grande del Muro ni sus columnas laterales. El listado mantiene su composición.

El botón «Leer artículo», el título y la imagen enlazan a la misma URL individual. El contenido continúa mediante scroll vertical hasta la pregunta original y los comentarios. El acceso superior «Comentarios» abre y desplaza la vista a esa conversación. «Volver al Muro» reutiliza el historial de navegación para recuperar la posición previa; una entrada directa vuelve al Muro como destino alternativo.

## Verificación

`scripts/check-community-reader.mjs` ejecuta el controlador real de `app.js` dentro de un entorno de documento e historial simulado. Comprueba los botones de los tres artículos en archivo local, HTTP y HTML independiente, el cambio de URL, la aparición del texto íntegro en la vista amplia, el acceso a comentarios, el retorno con posición previa y la entrada directa. También conserva el comportamiento de Ctrl+clic.

La batería existente sigue comprobando los seis estados de usuario, párrafos originales, metadatos, comentarios, guardados y demás secciones. El empaquetado genera nuevamente el HTML completo de las tres rutas para lectura e indexación sin depender de JavaScript.

No se ha realizado una comprobación visual en un navegador real. El funcionamiento de comentarios y cuentas sigue siendo el del prototipo local anterior. No se ha desplegado un sitio nuevo.
