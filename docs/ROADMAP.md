# Roadmap de Card Control

> Los estados son reportes de validación en la conversación, no una auditoría del repositorio ni prueba de merge.

| Versión    | Funcionalidad                                  | Estado                  |
| ---------- | ---------------------------------------------- | ----------------------- |
| v0.3       | Tarjetas y cortes programados                  | ✅ Validada             |
| v0.4       | Saldos iniciales y conciliación                | ✅ Validada             |
| v0.5       | Suscripciones y confirmación de cobros         | ✅ Validada             |
| v0.6       | Estados, programación histórica y conciliación | ✅ Validada             |
| v0.7.0     | Navegación móvil y Drawer                      | ✅ Validada             |
| v0.7.1     | Separación de Inicio, Compras, MSI y Tarjetas  | ✅ Validada             |
| v0.7.2.1   | Filtrado de movimientos                        | ✅ Validada             |
| v0.7.2.2   | Historial de compras con PrimeNG               | ✅ Validada             |
| v0.7.2.3-A | Pruebas de MovimientosTabla                    | ✅ Validada             |
| v0.7.2.3-B | Pruebas de MovimientosPage                     | 🔄 Siguiente incremento |

## Próximas prioridades

1. Completar las pruebas de integración de MovimientosPage.
2. Revisar la experiencia responsive del historial de compras.
3. Completar la consulta y administración de planes MSI.
4. Implementar la detección de suscripciones al registrar compras manuales.
5. Revisar las reglas de edición de programaciones históricas.
6. Realizar una validación integral y preparar la siguiente versión estable.

## Checklist de cada entrega

- [ ] Commit de respaldo
- [ ] Archivos y contratos reales revisados
- [ ] Prettier, ESLint, build, Vitest
- [ ] Pruebas funcionales y datos existentes conservados
- [ ] Diff revisado, commit y push
- [ ] Documentación actualizada
