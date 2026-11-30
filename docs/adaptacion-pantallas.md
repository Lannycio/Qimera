# La Revista — revisión 0.3.9

La cabecera conserva las tres zonas indicadas por el autor: título y fotografía a la izquierda, revista destacada al centro e introducción con el ojo proporcionado a la derecha. Se amplían la foto lateral, el ojo, la tipografía y los adornos. La estrella se sitúa delante de la esquina del título. La fotografía incorpora cinta ajedrezada y un corazón. Los tamaños se adaptan por ancho y el alto de la revista sigue limitado por la pantalla.

Los dos ojos conservan sus bytes y transparencia originales. Inicio mantiene la composición aprobada. No se aplica zoom global ni se agregan franjas laterales.

Kony Vera se agrega al listado de colaboradores con la función Entrevista. Su tarjeta indica Próximamente hasta contar con su contenido. Las cinco entrevistas ya disponibles conservan sus páginas originales. Se mantiene retirado el crédito desactualizado de Scarlette y se conservan los otros 19 créditos de la edición.

El texto de Más ediciones permanece al lado de su revista y se alinea con el área de la portada. El recuadro de La historia continúa ocupa el espacio restante.

## Giro de página

La implementación anterior dibujaba 128 franjas dentro de un canvas; sus uniones seguían visibles. Esta revisión elimina las franjas. Dibuja cada cara completa una vez y recorta ambas alrededor del pliegue que se forma al mover la esquina. El reverso se refleja alrededor de ese pliegue, con sombras continuas. El desplazamiento del gesto corresponde a la posición real de la esquina y también responde a su altura.

Se conservan las caras correctas, las 72 páginas, la cancelación del gesto, los estados de acceso y el cambio inmediato cuando se solicita movimiento reducido. Las páginas en reposo continúan usando imágenes HTML.

## Verificación

1807 comprobaciones automáticas: paginación en ambos sentidos, acceso en seis modalidades, conservación del área de la hoja, reflexión de la esquina, extremos del pliegue, datos de Kony, créditos, enlaces, recursos y sintaxis.

Se valida con lxml el HTML de 144 casos del lector, la agrupación del archivo, los ojos originales y la franja de suscripción.

La revisión del renderizado y del gesto en Chrome queda pendiente porque su control no está disponible. Estas comprobaciones no sustituyen la revisión visual.
