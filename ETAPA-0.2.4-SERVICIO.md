# v0.2.4: servicio de aplicación para compras y MSI

- `MovimientosService` concentra validaciones de negocio, asignación de periodo y persistencia de compras y MSI.
- `Dashboard` coordina estado de carga, actualización, navegación y Toast; ya no crea planes ni movimientos directamente.
- `TarjetasRepository` sigue encapsulando Dexie.
- El formulario conserva `input()` y `output()`, sin decoradores legacy.

## Validación
```bash
npm run format
npm run lint
npm run build
npm test
```

Pruebas manuales: compra normal antes y después del corte, MSI de 3 cuotas, limpieza después de éxito, conservación ante error y doble clic. No hacer merge hasta validar.

**Nota:** La separación completa de formularios y pruebas del servicio continúa en la siguiente iteración.
