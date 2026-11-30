# Qimera

Revista, moda, identidad y comunidad. Sitio estático con navegación, Colección, artículos del Muro, entrevistas y vistas de cuenta del prototipo.

## Publicar para probar desde el celular

1. Abre GitHub Desktop e inicia sesión en tu cuenta.
2. Selecciona **File → Add local repository** y agrega la carpeta de este proyecto.
3. Si aparecen cambios pendientes, escribe `Primera versión de Qimera` en Summary y pulsa **Commit to main**.
4. Pulsa **Publish repository**. Elige un nombre, por ejemplo `qimera`. Para GitHub Pages en una cuenta gratuita, desmarca **Keep this code private** y publica en tu cuenta personal.
5. Abre el repositorio en GitHub. Ve a **Settings → Pages** y selecciona **GitHub Actions** en Source.
6. En **Actions → Publicar Qimera**, pulsa **Run workflow** sobre `main`. Si la ejecución inicial falló antes de activar Pages, inicia una nueva después de cambiar ese ajuste.
7. Espera a que termine con éxito y abre el enlace de **Settings → Pages → Visit site** en tu teléfono.

La configuración detecta automáticamente el nombre del repositorio y el dominio asignado por GitHub Pages. No necesitas cambiar rutas a mano ni subir el HTML independiente de gran tamaño. Tras nuevas modificaciones, guarda un commit y pulsa **Push origin**: el mismo flujo actualiza la página.

La carpeta original local ya se inicializó como repositorio Git, sin crear ningún repositorio remoto ni publicar el sitio. Si estás usando una copia extraída del ZIP, GitHub Desktop puede ofrecerte crear su repositorio local al agregarla.

## Comprobación y generación

Se usa Node 24 y no hay dependencias npm que instalar.

```text
node scripts/check.mjs
node scripts/package.mjs --static-only
node scripts/prepare-github-pages.mjs
```

`QIMERA_BASE_PATH` define la subcarpeta del sitio y `QIMERA_SITE_URL` su dirección pública. GitHub Actions proporciona ambos valores automáticamente. El resultado se genera en `github-pages/`, carpeta ignorada por Git.

Los textos originales del Muro están en `content/community-articles.json`. Las imágenes y los estilos se encuentran en `dist`. Las rutas del sitio y los metadatos de sus artículos se adaptan al prefijo de publicación.

Las cuentas reales, los cobros y las conversaciones compartidas entre personas aún no están conectados. La publicación sirve para comprobar el prototipo y sus vistas adaptadas a distintas pantallas. La prueba visual en un teléfono se realiza tras publicar el enlace.

Documentación oficial:

- https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
