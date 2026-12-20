# Card Control v0.3.4.5: base de cortes con vigencia

Este incremento agrega `ConfiguracionCorte` y la tabla Dexie v3 `configuracionesCorte`.

- `TarjetasService.programarCorte(id, "2027-02", 20)` valida una vigencia futura.
- `TarjetasRepository.programarCorte()` rechaza la programación cuando existen movimientos, cuotas MSI, pagos o vencimientos desde ese periodo.
- `crearPeriodoVigente()` calcula inicio a partir del corte anterior, incluso cuando cambia el día.
- Se conserva el valor histórico de `diaCorte` en la tarjeta.

**Importante:** todavía NO se conectan estas reglas al dashboard, al registro de compras ni al generador de MSI. No programes cambios reales hasta completar esa integración, porque las rutas actuales siguen usando el día de corte original. La UI y la propagación a todos los cálculos serán el siguiente incremento.

Ejecuta `npm run format`, `npm run lint`, `npm run build` y `npm test`. Antes de abrir la app, respalda IndexedDB: la migración v3 es aditiva, pero no reversible automáticamente.
