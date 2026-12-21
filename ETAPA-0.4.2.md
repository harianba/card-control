# Card Control v0.4.2 - Persistencia de saldos iniciales

- Dexie version 4, tabla `saldosIniciales`, migracion aditiva.
- `TarjetasRepository.guardarSaldoInicial()` guarda una sola entrada por tarjeta/periodo.
- `obtenerSaldosIniciales()` consulta el historial.
- Pruebas con fake-indexeddb e imports dinamicos de Dexie.

**No se suma aun el saldo inicial al dashboard.** Esta entrega solo incorpora persistencia; integracion con calculos y formulario en las siguientes etapas.

Antes de probar la migracion, respalda IndexedDB. Ejecuta:

```bash
npm run format
npm run lint
npm run build
npm test
```

Revisa que las tablas anteriores sigan disponibles y que se cree `saldosIniciales`.
