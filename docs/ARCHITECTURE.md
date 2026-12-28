# Arquitectura de Card Control

## Organización relevante
- `src/app/core/models.ts`: contratos de dominio persistido.
- `src/app/core/database.ts`: esquema y migraciones Dexie (`controlTarjetas`).
- `src/app/core/repositories/`: acceso a IndexedDB y transacciones.
- `src/app/features/dashboard/`: consulta y visualización de saldos.
- `src/app/features/saldos-iniciales/`: conciliación y ajustes.
- `src/app/features/suscripciones/domain/`: proyecciones y reglas de ocurrencias.
- `src/app/features/suscripciones/pages/`: administración y vista previa.

## Modelo de suscripción persistido
`Suscripcion`: `id`, `tarjetaId`, `nombre`, `montoCentavos`, `frecuencia`, `proximoCobro`, `activa`.
`FRECUENCIA_MENSUAL` incluye `MENSUAL` y `ANUAL`. El formulario puede usar `Date`; IndexedDB conserva una cadena `YYYY-MM-DD`.

## Persistencia
- La tabla `suscripciones` ya existe desde Dexie v1.
- Versiones posteriores agregaron vencimientos, configuraciones de corte y saldos iniciales.
- La entrega v0.5.6.1 propone Dexie v5 con `confirmacionesCobro` (clave primaria `id`, índices `suscripcionId`, `movimientoId`). Verificar esquema real antes de nuevas migraciones.

## Flujo de suscripción
1. Guardar suscripción en Dexie.
2. Proyectar cobros sin escribir movimientos.
3. Identificar ocurrencia por suscripción + fecha programada.
4. Confirmar mediante transacción que inserta movimiento y confirmación juntos.
5. El dashboard toma movimientos reales del periodo, no proyecciones como deuda.

## Restricciones y decisiones abiertas
- El periodo del movimiento confirmado debe calcularse con cortes vigentes, incluidos cambios programados.
- La validación de confirmaciones simultáneas y reversión requiere pruebas `fake-indexeddb`.
- Revisar compatibilidad de los modelos de proyección creados en v0.5.1 frente al contrato de `core/models.ts`.
