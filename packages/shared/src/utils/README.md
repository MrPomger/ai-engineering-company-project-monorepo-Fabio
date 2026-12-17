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

## Contratos y reglas de logística

`../types/models.ts` define contratos propuestos para `Product`, `Shipment`, `Carrier` e `InventoryMovement`: el briefing de TrackFlow describe las operaciones, pero no un esquema de datos formal. `Shipment` registra origen, destino, zona, peso y nivel de servicio; `Carrier` incorpora un perfil operativo para aplicar reglas conocidas sin depender del nombre visible.

`logistics.ts` conserva el scoring numérico configurable y añade estas reglas aportadas para elegir transportista:

- DHL es el único perfil elegible para envíos internacionales originados en Los Ángeles.
- Los transportistas locales de Zaragoza solo son elegibles para destino en zona metropolitana de Zaragoza.
- FedEx recibe preferencia para express en California; UPS para envíos desde Los Ángeles de más de 5 kg; MRW para envíos desde Zaragoza de menos de 2 kg; SEUR para destinos rurales de Aragón.

El briefing no proporciona tarifas, capacidades por peso, días de entrega, métricas de puntualidad ni pesos del score. Los valores de `exampleCarriers` son demostrativos y deben sustituirse por datos configurados/validados. La página HTML es una réplica JavaScript independiente y todavía no importa los módulos TypeScript.
