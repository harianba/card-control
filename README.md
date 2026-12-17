# Control de tarjetas: Angular standalone

## Paso 1: ejecutar

Requiere Node.js compatible con Angular 21 y npm.

```bash
npm install
npm start
```

Abrir http://localhost:4200. En IntelliJ: abrir esta carpeta como proyecto y ejecutar `npm start` desde la terminal o una configuración npm.

## Paso 2: probar flujo

1. Agregar tarjeta (ej. BBVA, corte 15, pago +20 días).
2. Registrar compra con fecha 2026-12-05: aparece en diciembre 2026.
3. Registrar compra con fecha 2026-12-20: aparece en enero 2027.
4. Registrar MSI de $1,000 a 3 meses: cuotas $333.33, $333.33 y $333.34.
5. Registrar un pago en el periodo seleccionado y observar el saldo restante.
6. Ejecutar `npm test` para comprobar reglas del motor.

## Alcance de esta entrega

Implementado: standalone Angular, tarjetas, compras, planes MSI, generación de cuotas, cortes, pagos, historial mensual, IndexedDB con Dexie y pruebas básicas. La información persiste en el navegador.

Pendiente: interfaz de suscripciones, fechas límite reales por estado de cuenta, importación/exportación, deuda global consolidada (con MSI futuras sin duplicar), ajustes/bonificaciones, edición, saldos iniciales, conciliación y PWA offline con service worker e iconos. El manifiesto es preliminar: **todavía no se considera PWA instalable completa**.

## Advertencias del prototipo

- La fecha límite se estima con días naturales y puede diferir del banco.
- Los pagos se asignan manualmente al periodo seleccionado; no se valida sobrepago.
- El historial refleja las cuotas MSI del periodo, no prueba su liquidación individual.
- Los saldos se calculan con los movimientos registrados; no sustituyen el estado de cuenta bancario.
- No guardar datos sensibles como números completos de tarjeta o CVV.
