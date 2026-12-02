# ENTRE-SENTIRES — versión web

Libro digital con cinco laboratorios integrados y contraportada (propuesta 3).

## Publicación en GitHub Pages

1. Descomprimir el ZIP. El archivo `index.html` debe quedar en la raíz del repositorio, junto con `css`, `js`, `laboratorios`, `recursos` y `.nojekyll`. No subir el ZIP ni el HTML monolítico de respaldo.
2. En GitHub Desktop, crear o seleccionar un repositorio llamado `entre-sentires`. Copiar los archivos y carpetas del ZIP descomprimido dentro de la carpeta local del repositorio.
3. Hacer Commit to main y Publish repository (o Push origin si ya está publicado). Para GitHub Pages con cuenta gratuita, usar un repositorio público.
4. En GitHub web, abrir el repositorio → Settings → Pages → Build and deployment → Source: Deploy from a branch → main → /(root) → Save.
5. Abrir la dirección que GitHub Pages muestre. Si el repositorio pertenece a `ideasestudio` y se llama `entre-sentires`, la dirección será `https://ideasestudio.github.io/entre-sentires/`.

## Estructura

- `index.html`: portada general, introducción e índice.
- `css/estilos.css`: estilos del lector general.
- `js/navegacion.js`: navegación integrada.
- `js/acceso-indice.js`: acceso al índice en las cinco portadas de laboratorio.
- `laboratorios/laboratorio-1` a `laboratorio-5`: páginas y código de interacciones de cada laboratorio.
- `recursos/`: imágenes, audios, videos y PDF originales, deduplicados por contenido. No renombrar individualmente los recursos sin actualizar sus referencias.
- `.nojekyll`: publicación estática directa.

La apertura de cada laboratorio se realiza bajo demanda. Las imágenes de las páginas utilizan carga diferida cuando es posible. Los enlaces externos y las tipografías remotas requieren internet, igual que en la versión original.

## Comprobación

Se verificaron los recursos extraídos mediante SHA-256, las rutas relativas de los recursos, los recuentos de páginas/pliegos y la sintaxis de los 101 bloques o archivos JavaScript. El navegador de pruebas bloqueó el acceso al servidor local; falta verificar visualmente la navegación e interacciones en el sitio publicado.
