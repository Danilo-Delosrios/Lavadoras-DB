# Lavadoras DB

App para registrar alquileres de lavadoras. Funciona sin internet y guarda los datos solo en el dispositivo.

## Publicar en GitHub Pages
1. Crear en github.com un repositorio público y vacío.
2. En esta carpeta:
       git remote add origin URL_DEL_REPOSITORIO
       git push -u origin plan-app-lavadoras:main
3. En el repositorio: Settings > Pages > Deploy from a branch > main, carpeta / (root).
4. Abrir la dirección en Chrome del celular y elegir "Instalar app" o "Añadir a pantalla de inicio".

## Actualizar
Cambiar el número de VERSION en sw.js, hacer commit y `git push origin plan-app-lavadoras:main`.
Si se agregan archivos, incluirlos en la lista de sw.js. En el celular, cerrar la app por completo y volver a abrirla.

## Probar
    npm install
    npm test
    python -m http.server 8000
