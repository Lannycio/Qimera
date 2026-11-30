# Preparación para GitHub Pages · 0.9.3

La publicación se prepara en la carpeta del proyecto actual. Se creó un repositorio Git local vacío con rama `main`; no se creó repositorio remoto, no se subió código a GitHub y no se publicó el sitio. El usuario realiza esos pasos mediante GitHub Desktop y los ajustes de GitHub Pages descritos en README.md.

## Rutas y despliegue

El sitio admite una ruta base configurable mediante `data-qimera-base`. `Q.sitePath` genera direcciones públicas y `Q.routePath` las convierte de nuevo a las rutas internas de la aplicación. La navegación inicial, los clics, el retorno y los metadatos de los artículos respetan ese prefijo. El valor predeterminado `/` conserva el comportamiento de la versión local y de un alojamiento en la raíz del dominio.

`scripts/prepare-github-pages.mjs` copia los archivos estáticos a `github-pages/`, ajusta bases y enlaces iniciales y reconstruye canonical, Open Graph y BlogPosting de los tres artículos con la URL real de publicación. La generación estática conserva el texto completo de las entradas en el HTML.

El flujo `.github/workflows/pages.yml`, llamado **Publicar Qimera**, recibe `base_path` y `base_url` de `actions/configure-pages`, comprueba el sitio y publica la carpeta generada con las acciones oficiales de Pages. Funciona al guardar cambios en `main` y mediante Run workflow. GitHub Pages debe configurarse antes con Source = GitHub Actions.

El empaquetado admite `--static-only`, de modo que la publicación no genera ni necesita subir el HTML independiente de unos 120 MB. Git ignora ese archivo, `.openai/` y la carpeta de salida. El ZIP del proyecto excluye los mismos archivos generados y el historial Git, pero conserva el flujo de publicación.

## Comprobación

- 4249 comprobaciones automáticas, incluidas apertura de artículos, comentarios y retorno dentro de una subcarpeta de repositorio.
- Generación de 80 páginas HTML con el prefijo de prueba `/qimera/`.
- Canonical, imágenes y autor de los tres artículos con la ruta completa de publicación.
- Comprobación de mayúsculas y minúsculas en las referencias de recursos, para evitar diferencias entre Windows y el alojamiento Linux.
- Se conservan los estilos, imágenes y textos originales; los cambios de la aplicación se limitan al manejo de rutas y metadatos.

La prueba bajo un prefijo utiliza una dirección prevista para comprobar la generación; no certifica que esa URL esté publicada. La primera ejecución real de GitHub Actions y la revisión en un teléfono se realizan después de subir el repositorio. Cuentas, pagos y conversaciones entre personas continúan sin servicios de producción conectados.
