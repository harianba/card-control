# Card Control v0.3.3a: vencimiento real por periodo

Esta entrega agrega `vencimientos` a Dexie v2 (migración aditiva) y permite corregir la fecha límite del corte seleccionado. No modifica `diaCorte`, los movimientos históricos ni los planes MSI.

La fecha configurada se conserva al recargar y se utiliza para el estado VENCIDO de ese periodo. Si no hay fecha real, sigue la estimación de `diasParaPago`.

Validar: `npm run format`, `npm run lint`, `npm run build`, `npm test`. Probar corrección de un periodo, recarga y consulta de otro mes. **Siguiente incremento:** cambios de día de corte con vigencia y reglas de migración de periodos.
