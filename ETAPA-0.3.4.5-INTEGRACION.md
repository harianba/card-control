# Card Control: cortes vigentes, integración inicial

DashboardQueryService y MovimientosService ahora usan `crearPeriodoVigente` y `periodoDeFechaVigente`. Las cuotas MSI futuras usan los días de corte aplicables a cada periodo. Se conservan vencimientos reales por periodo.

## Antes de usar
- Ejecuta `npm run format`, `npm run lint`, `npm run build`, `npm test`.
- Prueba tarjeta con corte 15 y nueva regla 20 desde febrero de 2027.
- Comprueba enero (corte 15), febrero (corte 20), marzo (corte 20).
- Registra compra el 18 de enero: pertenece a febrero.
- Registra MSI con primer periodo enero y comprueba cuotas de febrero y marzo.
- Comprueba que no se modifican compras, cuotas y pagos históricos.

**Limitaciones:** No hay interfaz para programar el cambio; no se debe modificar la tabla manualmente. La prevención de conflictos al editar reglas existentes y la migración de movimientos futuros quedan pendientes. No hagas merge hasta cerrar estas validaciones.
