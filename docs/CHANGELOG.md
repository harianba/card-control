# Historial de cambios de Card Control

Este registro resume hitos reportados durante el desarrollo. No sustituye `git log` ni garantiza fechas de publicación.

## En desarrollo: v0.7.3.3

### Añadido

- Utilidad compartida periodo-msi.ts.
- Validación de identificadores de periodos MSI.
- Validación de pertenencia de periodos a tarjetas.
- Modelo DetalleMensualidadMSI.
- Clasificación temporal de mensualidades.
- Consulta de cuotas ordenadas por número de pago.

### Mejorado

- Reutilización de resumirPlanMSI().
- Eliminación de validaciones duplicadas de periodos.
- Separación entre dominio y presentación.

### Pruebas

- periodo-msi.spec.ts.
- detalle-mensualidades-msi.spec.ts.
- Validación de importes originales.
- Validación de pertenencia a planes y tarjetas.
- Verificación de inmutabilidad.

### Pendiente

- Diálogo PrimeNG de mensualidades.
- Integración con la tabla de planes.
- Pruebas de presentación e interacción.

## v0.7.3.2: Historial de planes MSI

### Añadido

- PlanesMsiTabla.
- Consulta de planes registrados.
- Presentación de periodos de facturación.
- Estados temporales de planes.
- Importes futuros programados.
- Integración con MsiPage.

### Pruebas

- planes-msi-tabla.spec.ts.
- msi-page.spec.ts.
- Carga de planes y mensualidades.
- Registro y actualización.
- Validación de importes.
- Manejo de errores.

## v0.7.3.1: Resumen de planes MSI

### Añadido

- ResumenPlanMSI.
- Estados PROGRAMADO, EN_CURSO y FINALIZADO.
- Conteo de cuotas anteriores, actuales y futuras.
- Importe correspondiente al periodo.
- Importe programado futuro.

### Pruebas

- resumen-planes-msi.spec.ts.
- Validación de importes.
- Validación de mensualidades.
- Validación de periodos.
- Planes que atraviesan cambios de año.

## v0.7.2: Historial de movimientos

### Añadido

- Historial de compras con PrimeNG Table.
- Filtros por tarjeta, periodo y origen.
- Etiquetas legibles de periodos.
- Total de movimientos filtrados.
- Mejoras responsive.

### Pruebas

- Filtrado de movimientos.
- MovimientosTabla.
- MovimientosPage.
- Registro y actualización del historial.
- Manejo de errores.
- Prevención de registros simultáneos.

## v0.7.2.3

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
