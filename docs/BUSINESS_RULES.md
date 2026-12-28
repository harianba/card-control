# Reglas de negocio financieras

## Periodos y cortes
- Los periodos se asignan según la fecha de corte vigente.
- Los cambios de corte no reasignan compras, pagos ni MSI históricos de manera silenciosa.
- La programación de múltiples cambios de corte es capacidad avanzada, no flujo principal.
- La conciliación de saldos iniciales para tarjetas con cortes programados permanece restringida hasta integrar esos periodos.

## Compras, MSI y pagos
- Todos los importes se representan como centavos enteros.
- Las compras normales y las mensualidades MSI del periodo integran el saldo real.
- Los pagos aplicados al periodo se descuentan una sola vez.
- El saldo pendiente no debe ser negativo; el excedente se muestra como saldo a favor.
- Los saldos a favor no se transfieren automáticamente a otros periodos.

## Saldos iniciales
- El ajuste inicial representa únicamente deuda no capturada en compras/MSI existentes.
- Un saldo inicial por tarjeta y periodo; no duplicar registros.
- Distinguir saldo original del estado de cuenta de saldo restante después de pagos.
- Los ajustes no se trasladan automáticamente a periodos posteriores.

## Suscripciones
- Frecuencia `MENSUAL` o `ANUAL`; `proximoCobro` persistido en `DD-MM-YYYY`.
- Una proyección es informativa: no aumenta la deuda real ni crea una compra.
- Al confirmar, crear movimiento real y registro de ocurrencia en una sola transacción.
- Identidad de ocurrencia: suscripción + fecha programada, independiente del importe.
- Rechazar confirmaciones duplicadas; la clave primaria de ocurrencia protege concurrencia.
- No sumar simultáneamente proyección y compra confirmada al saldo real.

## Cálculos conceptuales
- Saldo real facturado = compras + MSI del periodo + ajuste inicial aplicable.
- Pendiente = máximo(0, saldo real - pagos).
- Saldo a favor = máximo(0, pagos - saldo real).
- Cargos previstos = suscripciones proyectadas aún no confirmadas, asignadas al periodo pertinente.
- Saldo estimado debe presentarse por separado del real; definir tratamiento de pagos y créditos antes de implementarlo.

## Validaciones pendientes
- Pruebas transaccionales y simultáneas de confirmaciones.
- Conciliación entre cargos confirmados y compras registradas manualmente.
- Cálculo de periodos vigentes para suscripciones con cambios de corte.
