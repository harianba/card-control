# Card Control v0.3.4.1: presentación

- Fechas de tablas: dd-MM-yyyy; fechas de tarjeta: dd de mes de yyyy.
- Pipe puro que evita desfases por zonas horarias; IndexedDB conserva ISO YYYY-MM-DD.
- Encabezado de tarjeta con Tag de estado financiero y ToggleSwitch de actividad.
- Botones existentes con iconos PrimeIcons.
- Esta iteración conserva la edición actual; el formulario reactivo único y su estado dirty se implementarán en 0.3.4.2.

## Validar
```bash
npm run format
npm run lint
npm run build
npm test
```

Prueba cambios de estado, fechas límite reales, edición y pagos. Revisa especialmente la vista móvil. No hagas merge todavía.
