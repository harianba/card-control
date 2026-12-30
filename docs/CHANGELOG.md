# Historial de cambios de Card Control

Este registro resume hitos reportados durante el desarrollo. No sustituye `git log` ni garantiza fechas de publicación.

## v0.7.2.3 (en desarrollo)

### Pruebas

- Cobertura del componente MovimientosTabla.
- Validación de filtros y opciones de periodos.
- Comprobación de etiquetas de origen.
- Registro del locale es-MX en test-setup.ts.

## v0.7.2 (Filtrado de movimientos)

### Añadido

- Historial de compras con PrimeNG Table.
- Filtros por tarjeta, periodo y origen.
- Total de movimientos filtrados.
- Etiquetas de periodos comprensibles.

## v0.7.1 (Separación de Inicio, Compras, MSI y Tarjetas)

### Modificado

- Separación entre dashboard y operaciones de captura.
- Registro de compras en Movimientos.
- Registro MSI en su sección.
- Registro y administración de tarjetas.
- Formato compartido de periodos.

## v0.7.0 (Navegación móvil y Drawer)

### Añadido

- Navegación inferior móvil.
- Drawer PrimeNG.
- Navegación superior de escritorio.
- Identificación de rutas activas.

## v0.6 (Estados, programación histórica y conciliación)

### Añadido

- Ciclo de vida de suscripciones.
- Migraciones Dexie v6, v7 y v8.
- Programaciones y vigencias históricas.
- Confirmación de cobros históricos.
- Conciliación de compras manuales.
- Proyecciones resumidas.
- Clasificación del origen de movimientos.

## v0.5 (Suscripciones y confirmación de cobros)

- Modelos y repositorio de suscripciones con frecuencia mensual/anual.
- Proyecciones de cobros y vista previa de 3, 6 y 12 ocurrencias por suscripción.
- Formulario PrimeNG y DatePicker con fechas locales.
- Identidad de ocurrencias y propuesta de confirmación transaccional en Dexie v5.
- Pendiente: pruebas de integración, botón de confirmación e integración financiera.

## v0.4 (estado de publicación por verificar)

- Conciliación de saldos iniciales, pagos anteriores y saldos a favor.
- Integración con dashboard y pruebas financieras.

## v0.3 (estado de publicación por verificar)

- Administración de tarjetas y periodos con reglas de corte vigentes.

## Cómo mantener este archivo

Al cerrar un incremento, registrar número de entrega, cambios, pruebas, limitaciones, commit y fecha real de integración. Consultar `git log` para información definitiva.
