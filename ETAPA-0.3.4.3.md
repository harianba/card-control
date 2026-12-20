# v0.3.4.3 - Administración con Reactive Forms

Editar nombre, banco, color (PrimeNG ColorPicker) y activación (ToggleSwitch). Guardar solo si `dirty` y válido; cancelar restaura valores. Persistencia vía TarjetasService.

## Verificar
`npm run format && npm run lint && npm run build && npm test`

Prueba cambios de color, activar/desactivar, cancelar, recargar, errores y navegación. El guardado de datos y activación se realiza mediante dos operaciones; una falla entre ambas puede dejar cambios parciales. La transacción atómica se implementará con un método unificado del repositorio en la siguiente iteración.

La edición de fechas y periodos con vigencia sigue pendiente. No hacer merge todavía.
