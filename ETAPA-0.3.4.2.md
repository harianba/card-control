# v0.3.4.2: Dashboard de solo consulta y navegación a administración

- TarjetasResumen mantiene saldos, periodos y registro independiente de pagos.
- Se eliminan los editores inline y el ToggleSwitch del resumen.
- Botón Administrar navega a `/tarjetas/:id/editar`.
- La nueva página muestra datos reales, en solo lectura, hasta implementar formulario reactivo en 0.3.4.3.
- No se modifica Dexie ni el motor financiero.

## Validación
`npm run format && npm run lint && npm run build && npm test`

Prueba botón Administrar con varias tarjetas, URL directa, ID inexistente, navegación de regreso y registro de pagos. No hacer merge todavía.
