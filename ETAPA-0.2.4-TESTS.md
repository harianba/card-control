# Card Control v0.2.4.5 - Pruebas

Requiere `npm install --save-dev fake-indexeddb`.

```bash
npm run format
npm run lint
npm run build
npm test
```

Pruebas unitarias con `TestBed` y repositorios simulados para TarjetasService, MovimientosService y PagosService. Pruebas de integración de Dexie con `fake-indexeddb/auto`, sin usar datos del navegador.

Si la configuración de Vitest ejecuta pruebas en paralelo y aparecen conflictos con el singleton `db`, se recomienda aislar la base de datos por archivo o crear una instancia de prueba independiente.

No se incluyen todavía pruebas de componentes UI ni conciliación de sobrepagos. No integrar a main hasta ejecutar la batería completa.
