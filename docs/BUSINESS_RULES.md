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

- Una suscripción registrada no equivale a un movimiento financiero.
- Solo las suscripciones activas participan en las proyecciones.
- Las suscripciones suspendidas o canceladas conservan sus confirmaciones históricas.
- La confirmación de una suscripción y la confirmación de un cobro son operaciones distintas.
- Los cobros proyectados no incrementan la deuda real.
- No se confirman automáticamente cobros futuros.
- Los cobros pendientes se confirman manualmente.
- Los importes históricos deben conservarse según su programación original.
- Una ocurrencia confirmada no puede confirmarse nuevamente.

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

## Conciliación

- Una compra manual puede vincularse con una ocurrencia.
- Vincular no crea otro movimiento.
- Las coincidencias no se consideran duplicados definitivos.
- El usuario puede registrar otro movimiento cuando corresponda.
- Las operaciones de confirmación deben ser transaccionales.

## Periodos

- Los movimientos pertenecen al periodo de facturación correspondiente.
- Se respetan las configuraciones de corte vigentes.
- Los cambios de corte no deben modificar silenciosamente movimientos históricos.

## Saldos

- Las compras y mensualidades MSI integran el saldo real.
- Los pagos disminuyen el pendiente.
- Los excedentes se muestran como saldo a favor.
- Las proyecciones permanecen separadas de la deuda real.

## Seguimiento de planes MSI

### Identidad

- Cada plan MSI tiene un identificador único.
- Cada mensualidad pertenece a un plan.
- Cada mensualidad pertenece a un periodo de facturación.
- Los periodos deben corresponder a la tarjeta del plan.

### Integridad de importes

- Los importes se almacenan en centavos enteros.
- La suma de mensualidades debe coincidir con el importe original.
- Las consultas no deben redistribuir importes.
- Las mensualidades históricas no deben modificarse silenciosamente.

### Estados temporales del plan

PROGRAMADO:
Todas las mensualidades corresponden a periodos futuros.

EN_CURSO:
El periodo de referencia está dentro del calendario del plan.

FINALIZADO:
El calendario del plan terminó antes del periodo de referencia.

Estos estados no representan el estado de pago.

### Posición temporal de mensualidades

ANTERIOR:
La mensualidad pertenece a un periodo anterior.

ACTUAL:
La mensualidad pertenece al periodo de referencia.

FUTURA:
La mensualidad pertenece a un periodo posterior.

### Restricciones financieras

- Una mensualidad anterior no significa pagada.
- Un plan finalizado no significa liquidado.
- El importe futuro no equivale necesariamente a deuda pendiente.
- Los pagos se registran por periodo de facturación.
- No se debe registrar el importe completo del plan como compra normal adicional.
- Las consultas y proyecciones MSI no modifican los saldos reales.

### Validación de periodos

- Los identificadores deben pertenecer a la tarjeta correspondiente.
- El sufijo del periodo utiliza YYYY-MM.
- Las fechas calendario utilizan YYYY-MM-DD.
- Los identificadores de tarjeta pueden contener guiones.
- No se deben inferir fechas de corte a partir del identificador del periodo.
