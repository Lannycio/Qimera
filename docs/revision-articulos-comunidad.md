# Publicaciones oficiales del Muro · 0.9.0

Fuente: `OPR IA Encargo 3(1).docx`, copia original íntegra. El SHA-256 del documento y los índices de sus párrafos figuran en `content/community-articles.json`. No hay revisiones pendientes ni imágenes incrustadas en ese Word.

Se incorporan tres entradas oficiales con la firma Qimera, fecha editorial 2026-11-29 y las categorías pedidas. Permanecen las cuatro muestras existentes; la publicación de ilustración eliminada anteriormente continúa ausente. No se modifican las secciones Revista, Entrevistas, Colección, Colaboradores, Perfil ni Suscripción.

## Contenido y estructura

La extracción conserva literalmente los títulos, bajadas, párrafos, cuatro H2 por artículo y preguntas finales. El Word no incluye H3 dentro de estos textos: se conserva esa jerarquía. Sus apartados de instrucciones «SEO Y GEO» y la lista de encabezados al final de cada texto se utilizan como metadatos y comprobaciones, sin duplicarlos como prosa del artículo.

| Ruta | Párrafos de desarrollo | H2 | Imagen del archivo |
| --- | ---: | ---: | --- |
| /comunidad/revistas-impresas-epoca-digital | 13 | 4 | Índice y créditos originales de Qimera#00 |
| /comunidad/moda-expresion-identidad | 15 | 4 | Fotografía editorial de dos modelos |
| /comunidad/accesorios-estilo-personal | 14 | 4 | Retrato editorial de Mal Vidal con boina y collar |

Las tres bajadas y preguntas finales se añaden a esos recuentos. Fotografías y páginas existentes se reutilizan sin alterar sus archivos. El ALT identifica el material real; en el tercer artículo difiere de la sugerencia genérica del Word porque el retrato no contiene todos los objetos enumerados en esa sugerencia.

## Integración

Se usa el Muro existente, sus ventanas, colores, tipos, botones, navegación, filtros, búsqueda, comentarios y guardados. Las entradas oficiales se muestran en la misma lista vertical, con una presentación editorial de papel y fotografías; no se añade una cuadrícula ni una interfaz social distinta. Los cuatro ejemplos anteriores siguen accesibles mediante «Ver más publicaciones».

Los comentarios emplean el mismo almacenamiento y permisos anteriores. Lectura gratuita en los seis estados; comentar y guardar requieren una sesión de prueba gratuita. Nadie puede editar ni borrar los artículos oficiales desde las herramientas de sus propias publicaciones. Las cuentas reales y los comentarios entre dispositivos siguen pendientes de la infraestructura de producción ya contemplada.

## Indexación y comprobaciones

El empaquetado genera HTML completo para las tres URL, sin depender de JavaScript para leer el texto. Incluye los meta title y description originales, keywords, canonical, Open Graph y BlogPosting con autor, fecha y cuerpo íntegro. Las URL se vuelven absolutas con el dominio real cuando se navega por HTTP; no se inventa un dominio de producción. Al salir de un artículo se retiran sus metadatos específicos. El servidor local sirve los índices estáticos de cada ruta.

Las pruebas de `node scripts/check.mjs` validan texto íntegro, encabezados, firma, fecha, enlaces, lectura en seis estados, comentarios y su persistencia, propiedad de las publicaciones, filtros y sustitución de metadatos. La comprobación del paquete compara de nuevo el HTML con los párrafos extraídos del DOCX, valida los datos estructurados y verifica que los recursos y el contenido ajeno a Comunidad permanezcan intactos.

No hubo una sesión de revisión visual en navegador disponible. No se ha desplegado el sitio ni se puede afirmar que ya esté indexado por buscadores.
