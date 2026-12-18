# Card Control v0.2.3: primera separación real de componentes

- Se extraen tarjetas resumen, compras y MSI a componentes standalone con `OnPush`.
- La comunicación usa `input.required()` y `output()`; no se usan `@Input` ni `@Output`.
- Se introduce `TarjetasRepository` como capa de persistencia Dexie.
- El dashboard conserva temporalmente los formularios y la coordinación. La siguiente iteración los migrará a formularios reactivos y servicios de aplicación.
- Se mantienen los cálculos existentes sin modificaciones.

## Comprobar
```bash
npm run format
npm run lint
npm run build
npm test
npm start
```

## Prueba manual
1. Registrar dos tarjetas y compras en distintos periodos.
2. Registrar MSI y comprobar la tabla por mes.
3. Registrar un pago desde una tarjeta y comprobar el saldo.
4. Refrescar y comprobar persistencia IndexedDB.

**Nota:** El importe de pago se controla ahora por tarjeta/periodo, evitando que todas las tarjetas compartan el mismo campo.
