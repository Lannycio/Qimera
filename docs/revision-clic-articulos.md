# Corrección del clic en los artículos · 0.9.2

## Fallo reproducido

La inspección del HTML independiente de 0.9.1 encontró una etiqueta `<base href="/">`, ausencia del ajuste de base para archivos locales y 22 referencias a módulos externos, además de sus 22 copias integradas. Las expresiones del empaquetado eliminaban líneas terminadas en LF, pero el HTML de entrada conservaba finales de línea CRLF de Windows.

La navegación empleaba `history.pushState` con una ruta relativa de fragmento. Una base situada fuera del archivo abierto puede hacer que el destino se resuelva con otro componente de ruta. Para un documento `file:`, el historial no permite reescribir ese componente. Como el controlador ya había cancelado el clic nativo, la excepción interrumpía la apertura del artículo.

La prueba anterior resolvía las direcciones siempre respecto de `location.href`, por lo que no representaba esta condición. Se actualizó el entorno de prueba para resolverlas con `document.baseURI` y aplicar la restricción de las rutas locales. El código anterior falló al pulsar «Leer artículo» con `SecurityError: History cannot rewrite the path of a local file.`

## Corrección

El empaquetado contempla CRLF y LF al retirar la base, las precargas y los scripts enlazados de la versión independiente. La navegación con fragmentos construye una URL absoluta respecto del archivo abierto antes de entregarla al historial. Esto evita que una base errónea cambie el archivo de destino.

El empaquetado valida el resultado completo: ausencia de base, ausencia de scripts externos, un único ejemplar de cada uno de los 22 módulos y sintaxis válida de todo el código integrado. Se añade `Abrir_Qimera_0.9.2.html` como acceso inequívoco a la versión corregida, directamente en Comunidad. Debe permanecer junto a la carpeta `dist`.

Se conservan íntegros los artículos y la vista amplia de 0.9.1. La corrección no modifica CSS, tipografías, fotografías ni otras secciones.

## Alcance de la comprobación

4220 comprobaciones automáticas superadas, incluidas apertura, comentarios y retorno con posición anterior para los tres artículos. Se cubren archivo local, HTTP, HTML independiente y archivos locales con una base ajena a su ruta.

La reproducción y las pruebas se realizaron con el controlador real de la aplicación y una representación del documento e historial que contempla la base del HTML. No hubo una herramienta de control del navegador disponible. La dirección exacta de la copia en la que el usuario observa el fallo se solicitó para poder contrastarla; la causa documentada corresponde al archivo generado inspeccionado.

Referencia técnica: https://html.spec.whatwg.org/multipage/nav-history-apis.html#can-have-its-url-rewritten
