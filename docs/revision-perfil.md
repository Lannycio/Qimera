# Mi cuenta y ajustes solicitados — 0.6.0

## Alcance

Se incorporan los nombres reales del catálogo, extractos y selector de edición en Colaboradores, su franja final de ancho completo, correcciones de presentación de adornos y la primera versión de Mi cuenta. No se cambian las diagramaciones ni las fuentes de Inicio, Revista, Entrevistas o Colección. Los módulos y hojas de diagramación de estas secciones permanecen intactos; en Colección solo se actualizan contenido, búsqueda y denominación del filtro Polerones. Las preguntas, respuestas, fotografías y créditos originales de las entrevistas no se modifican.

## Catálogo verificado

Fuente: 05_Revista/Paginas Qimera.pdf, páginas PDF 44–47, folios 43–46. Se contrastan las ilustraciones con los archivos originales de 07_Coleccion. Los nombres y precios se imprimen como contornos, por lo que la comprobación fue visual.

| ID conservado | Nombre en la web | CLP | Folio |
| --- | --- | ---: | ---: |
| polera-grafica | Polera Fuck The Clean Look | 28990 | 44 |
| falda-cuadros | Falda Heart | 35990 | 46 |
| short-tartan | Short Redcore | 40990 | 43 |
| vestido-patchwork | Vestido Qimera | 38990 | 44 |
| chaqueta-rosa | Poleron Q · Rosa | 30990 | 45 |
| lazo-tartan | Cinta Redcore | 8990 | 43 |
| camisa-grafica | Camisa Freak Star | 30990 | 43 |
| tote-qimera | Totebag Qimera | 12990 | 46 |
| chaqueta-negra | Poleron Q · Negro | 30990 | 45 |
| vestido-espirales | Vestido Kaos | 27990 | 44 |
| falda-collage | Falda Girl Weird | 25990 | 43 |
| vestido-floral | Vestido Lolipop | 33990 | 43 |
| falda-plisada | Falda Fairy | 17990 | 44 |

La grafía original es «Poleron Q» y «Lolipop». Ambos polerones comparten nombre y precio en la revista; el color añadido permite distinguirlos. No se incorporan prendas nuevas ni se inventan tallas, existencias o variantes comerciales.

## Extractos y ediciones

Cada marca usa una cita exacta ya transcrita y vinculada a la pregunta original. La Mestiza: identidad; BabyAngel: sueños; Mal Vidal: sus botones; Miau Miau: presentación original; Yui Chan: comunidad. Se muestra el autor cuando está identificado y la marca cuando el original no aporta un nombre. Son adelantos públicos autorizados en esta revisión; la entrevista completa y el archivo de fotos continúan bloqueados para no suscritos.

El selector muestra únicamente Qimera#00 y filtra junto a la disciplina. La lista de ediciones queda centralizada para incorporar futuras ediciones confirmadas. La invitación final ocupa una fila posterior al lateral y al listado: su fondo negro y sus bordes rosas se extienden hasta los extremos, conservando la alineación interna.

## Ornamentación

Los lazos rosa y azul, las perlas y las estrellas dibujadas son archivos con fondo blanco incorporado; el encaje tiene negro. No existen reemplazos transparentes equivalentes en la carpeta actual. Se mantienen sus bytes y sus encuadres. Filtros SVG locales retiran los tonos próximos al fondo solo de esos adornos; no se filtran fotos editoriales, prendas ni avatares. Los filtros también se incluyen en el HTML independiente y en todas las rutas. Este ajuste afecta a la presentación web, no produce nuevos PNG recortados.

Se reutiliza la hoja original de botones con transparencia real en Mi cuenta mediante un encuadre SVG, sin alterar el archivo. Las posiciones y tamaños existentes de los adornos en Revista, Entrevistas e Inicio no cambian.

## Perfil

Se toman como referencia los cinco mockups 6–6.4: menú lateral, crema, barras amarillas, recortes rosas, tarjetas de resumen y sello/marco del suscrito. Las rutas incluyen resumen, pedidos, guardados, suscripción, comunidad, ajustes y edición de perfil. En móvil el menú se distribuye en filas y el encabezado de suscripción se apila para no recortar el texto.

El nombre, usuario, presentación y foto se guardan localmente. La foto acepta JPG/PNG/WebP de hasta 1 MB. Los errores de lectura o selección conservan la última vista previa válida; quitar una foto no restaura la anterior cuando se selecciona luego un archivo inválido. Se escapan los textos al renderizar y se rechazan avatares SVG y direcciones ejecutables. Un fallo de escritura restaura el perfil previo y muestra el error.

La identidad y los guardados se conservan al cambiar de modalidad, renovar o cerrar la sesión de prueba. Los pedidos y la comunidad muestran estados vacíos en vez de inventar actividad. El resumen refleja los guardados y el carrito reales del prototipo. No hay seguidores ni cuentas separadas para comprar y participar.

Las modalidades permiten revisar los precios y condiciones antes de cambiar el estado de prueba. Premium y Coleccionista pasan después a Estándar Mensual, sin repetir el extra físico. Cancelar aquí devuelve la prueba a registrado; se explica que no hay una suscripción ni período pagado real. En producción se desactivan las acciones de simulación. No se implementan cobros, contraseñas, pedidos reales ni publicación de contenidos.

## Validación

3218 comprobaciones automáticas aprobadas: sintaxis de 16 módulos, rutas y activos, los 13 nombres/precios, búsqueda, filtros, carrito, lector, acceso en seis modos, extractos originales, edición, perfil validado, escape de HTML, persistencia, conservación del carrito y guardados, rechazo de datos malformados y dos regresiones de foto. Se mantiene el control de renovación Premium/Coleccionista a $15.000 CLP/mes.

No hay una conexión de navegador disponible. La comprobación visual en Chrome del perfil, la franja y los filtros de transparencia queda pendiente; los controles automáticos no equivalen a esa revisión.
