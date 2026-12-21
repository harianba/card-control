# Card Control v0.4.3: formulario de conciliación

Nueva ruta `/saldos-iniciales` con PrimeNG Select, InputNumber, Fieldset y Toast. Selecciona tarjeta, año y mes del corte; muestra compras, MSI y otros cargos ya registrados, calcula el ajuste y permite guardarlo una sola vez por periodo.

**Limitaciones intencionales:** no modifica todavía el saldo del dashboard. Para prevenir asignaciones incorrectas, bloquea tarjetas con cambios de corte programados hasta conectar las reglas vigentes. La conciliación de pagos previos y los MSI en curso debe revisarse antes de usar datos financieros reales.

Prueba con tarjeta sin cambios de corte: saldo bancario 5000, compras 1000, MSI 500 => ajuste 3500. Revisa duplicados y errores. Ejecuta `npm run format`, `npm run lint`, `npm run build`, `npm test`.
