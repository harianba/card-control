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

## Funcionalidades implementadas

### Tarjetas

- Registro y administración.
- Activación y desactivación.
- Cortes programados.
- Fechas límite de pago.

### Compras

- Registro manual.
- Historial con filtros.
- Identificación del origen.
- Asociación al periodo de facturación.

### Meses sin intereses

Card Control permite registrar y consultar planes de compras
a meses sin intereses.

Funcionalidades implementadas:

- Registro de planes MSI.
- Distribución exacta de importes.
- Generación de mensualidades.
- Asociación de cuotas a periodos de facturación.
- Consulta del historial de planes.
- Identificación de estados temporales.
- Consulta de importes programados futuros.
- Resumen de cuotas anteriores, actuales y futuras.
- Dominio de detalle de mensualidades.
- Validación de identificadores de periodos.
- Pruebas de dominio, componentes e integración.

Funcionalidades pendientes:

- Diálogo de detalle de mensualidades.
- Filtros por tarjeta y estado.
- Mejoras responsive del detalle.
- Resumen de compromisos MSI futuros.

Los estados temporales de planes y mensualidades
no representan confirmaciones de pago.

### Suscripciones

- Estados pendiente, activa, suspendida y cancelada.
- Programaciones y vigencias históricas.
- Proyecciones de 2, 6 y 12 meses.
- Confirmación manual.
- Conciliación con compras existentes.

### Dashboard

- Saldos por periodo.
- Pagos y saldos a favor.
- Compras y MSI.
- Clasificación del origen de movimientos.

### Experiencia móvil

- Bottom Navigation Bar.
- Drawer PrimeNG.
- Navegación adaptable.
