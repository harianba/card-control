# Roadmap de Card Control

## v0.7.2: Historial de compras

Estado: Validada funcionalmente.

### Funcionalidades completadas

- Registro de compras desde MovimientosPage.
- Historial de movimientos con PrimeNG Table.
- Filtros por tarjeta, periodo y origen.
- Identificación de compras manuales y suscripciones.
- Identificación de compras vinculadas.
- Presentación legible de periodos.
- Cálculo del total filtrado.
- Mejoras responsive.
- Pruebas de dominio.
- Pruebas de MovimientosTabla.
- Pruebas de integración de MovimientosPage.

## v0.7.3: Administración de MSI

Estado: En desarrollo.

### v0.7.3.1: Resumen de planes

Estado: Validada.

- Resumen individual de planes MSI.
- Clasificación temporal de planes.
- Identificación de cuotas anteriores, actuales y futuras.
- Cálculo de importes programados.
- Validación de importes y mensualidades.
- Pruebas Vitest.

### v0.7.3.2: Historial de planes

Estado: Validada.

- Componente PlanesMsiTabla.
- Presentación de tarjetas y establecimientos.
- Importe original y plazo.
- Primer y último periodo.
- Estado temporal del plan.
- Importe futuro programado.
- Integración con MsiPage.
- Pruebas de componentes e integración.

### v0.7.3.3: Detalle de mensualidades

Estado: En desarrollo.

#### A. Validación compartida de periodos

Estado: Validada.

- Extracción de clavePeriodo() a periodo-msi.ts.
- Validación de pertenencia a tarjeta.
- Compatibilidad con UUID.
- Validación del formato YYYY-MM.
- Pruebas Vitest.

#### B. Dominio del detalle

Estado: Validada.

- DetalleMensualidadMSI.
- Clasificación ANTERIOR, ACTUAL y FUTURA.
- Ordenamiento por número de cuota.
- Conservación de importes persistidos.
- Reutilización de resumirPlanMSI().
- Pruebas Vitest.

#### C. Diálogo de mensualidades

Estado: Pendiente.

- Crear DetalleMsiDialog.
- Presentar cuotas individuales.
- Mostrar periodos e importes.
- Integrar selección desde PlanesMsiTabla.
- Coordinar apertura desde MsiPage.

#### D. Pruebas de integración

Estado: Pendiente.

- Apertura y cierre del diálogo.
- Selección de planes.
- Presentación de mensualidades.
- Pruebas responsive.
- Validación de ausencia de cambios financieros.

## Próximas prioridades

1. Completar DetalleMsiDialog.
2. Integrar el diálogo en MsiPage.
3. Validar la experiencia responsive de MSI.
4. Implementar filtros de planes MSI.
5. Revisar la conciliación inversa de suscripciones.
6. Preparar respaldo y restauración de IndexedDB.
7. Realizar una validación integral antes de la siguiente versión estable.

## Checklist de cada entrega

- [ ] Commit de respaldo
- [ ] Archivos y contratos reales revisados
- [ ] Prettier, ESLint, build, Vitest
- [ ] Pruebas funcionales y datos existentes conservados
- [ ] Diff revisado, commit y push
- [ ] Documentación actualizada
