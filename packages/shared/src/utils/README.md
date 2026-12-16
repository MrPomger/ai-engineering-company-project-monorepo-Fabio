# Cómo abrir la página de prueba

La página está en `packages/shared/src/utils/index.html`. Como el repositorio ya tiene otro `index.html` principal, abre la ruta completa de esta página.

## Pasos

1. Abre una terminal en la carpeta raíz del repositorio.
2. Inicia el servidor estático:

   ```powershell
   npx http-server . -p 3000 -a 0.0.0.0
   ```

3. En el navegador, visita:

   [http://localhost:3000/packages/shared/src/utils/index.html](http://localhost:3000/packages/shared/src/utils/index.html)

4. Usa los botones de la página para probar las colecciones, las búsquedas, las agregaciones y las validaciones.
5. Para detener el servidor, vuelve a la terminal y presiona `Ctrl+C`.

Si el puerto `3000` ya está ocupado, inicia el servidor con otro puerto, por ejemplo `3001`, y cambia también el puerto de la URL.
