# Card Control: descripción del proyecto

## Propósito
Aplicación para administrar tarjetas de crédito, compras, planes MSI, pagos, fechas de corte, saldos iniciales y suscripciones. La prioridad es mantener saldos consistentes y evitar duplicaciones.

## Stack observado en el desarrollo
Angular + TypeScript; PrimeNG para interfaz; Signals y formularios reactivos; Dexie sobre IndexedDB; Vitest; Prettier; ESLint; Git/GitHub.

## Alcance funcional
- Tarjetas y periodos de facturación con cambios de corte vigentes.
- Compras, MSI, vencimientos, pagos y conciliación de saldos iniciales.
- Saldos pendientes y a favor.
- Suscripciones mensuales/anuales, proyecciones y confirmación controlada de cargos.

## Estado
La implementación y validación de cada función debe confirmarse contra la rama actual. Este documento no certifica que una entrega esté integrada en `main`.

## Principios
Seguridad de datos locales; cambios incrementales; pruebas automatizadas y funcionales; separación entre proyecciones y movimientos reales.
