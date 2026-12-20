# Card Control v0.3.1 - Activar y desactivar tarjetas

- Acción por tarjeta en el resumen mensual.
- `TarjetasService.cambiarEstado()` y `TarjetasRepository.cambiarEstadoTarjeta()`.
- Se conserva el historial y la relación de movimientos/MSI/pagos.
- No se modifica el motor financiero.

## Validar
```bash
npm run format
npm run lint
npm run build
npm test
```

Prueba desactivar una tarjeta, recargar, reactivarla y confirmar que sus movimientos históricos permanecen. No se debe permitir registrar **nuevas compras** en tarjetas inactivas; verifica que los formularios filtren estas tarjetas. Las operaciones existentes permanecen visibles.

**Limitaciones:** esta iteración no implementa edición de fechas de corte ni saldos iniciales. La desactivación no equivale a liquidación. Para futuras fechas de corte, se requerirá configuración por vigencia para no alterar periodos históricos.
