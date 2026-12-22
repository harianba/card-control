# Roadmap de Card Control

> Los estados son reportes de validación en la conversación, no una auditoría del repositorio ni prueba de merge.

## v0.3: tarjetas y cortes
- Administración de tarjetas, periodos y cambios de corte: reportado funcional.
- Múltiples cambios programados: opción avanzada, sin reemplazar flujo principal.

## v0.4: saldos iniciales
- v0.4.1 dominio y cálculos: reportado validado.
- v0.4.2 Dexie: tabla observada.
- v0.4.3 formulario: reportado funcional.
- v0.4.4 dashboard y pagos: reportado funcional.
- v0.4.5 conciliación de pagos previos: reportado funcional tras correcciones.
- v0.4.6 saldos a favor y pruebas: reportado validado.
- v0.4.7 revisión para PR: preparada; verificar merge/tag reales.

## v0.5: suscripciones
- v0.5.1 dominio inicial y pruebas: reportado validado; revisar duplicación de modelo.
- v0.5.2 repositorio y validaciones: reportado funcional.
- v0.5.3 proyección mensual/anual con modelo original: reportado validado.
- v0.5.4 pantalla PrimeNG: reportado funcional.
- v0.5.4.1 DatePicker con `Date` en formulario: reportado funcional.
- v0.5.5 vista previa 3/6/12 cobros por suscripción: reportado funcional.
- v0.5.6 identidad de ocurrencia: script entregado; confirmar pruebas.
- v0.5.6.1 migración Dexie v5: tabla observada; transacciones no validadas todavía.

## Próximos incrementos
1. **v0.5.6.2**: pruebas de integración `fake-indexeddb` para transacciones, rollback, duplicados y concurrencia.
2. Botón **Confirmar cobro**, asignación al periodo vigente y prevención de doble registro manual.
3. Integración de compras + MSI + suscripciones confirmadas por periodo.
4. Dashboard: distinguir saldos reales, previstos y estimados.
5. Validación funcional, documentación, PR y merge.

## Checklist de cada entrega
- [ ] Commit de respaldo
- [ ] Archivos y contratos reales revisados
- [ ] Prettier, ESLint, build, Vitest
- [ ] Pruebas funcionales y datos existentes conservados
- [ ] Diff revisado, commit y push
- [ ] Documentación actualizada
