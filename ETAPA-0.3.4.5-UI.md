# Card Control v0.3.4.5 - Programación de cortes

Se agrega una sección en `/tarjetas/:id/editar` para programar un nuevo día de corte desde un periodo futuro. El repositorio rechaza cambios con movimientos, cuotas MSI, pagos o vencimientos afectados. Se muestran las configuraciones guardadas.

Validar: `npm run format`, `npm run lint`, `npm run build`, `npm test`. Prueba una tarjeta sin movimientos futuros y otra con MSI futuros (debe rechazar el cambio). Revisa que el dashboard use la nueva regla al consultar el periodo futuro.

Limitación: aún no hay vista previa dinámica de los periodos afectados. No se modifica automáticamente el historial.
