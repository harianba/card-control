import type { Movimiento } from '../../../core/models';
import type { ConfirmacionCobroPersistida } from '../../suscripciones/domain/confirmacion-cobros';

export const ORIGEN_MOVIMIENTO = {
  MANUAL: 'MANUAL',
  SUSCRIPCION: 'SUSCRIPCION',
  SUSCRIPCION_VINCULADA: 'SUSCRIPCION_VINCULADA',
} as const;

export type OrigenMovimiento = (typeof ORIGEN_MOVIMIENTO)[keyof typeof ORIGEN_MOVIMIENTO];

export function obtenerOrigenMovimiento(
  movimiento: Movimiento,
  confirmaciones: readonly ConfirmacionCobroPersistida[],
): OrigenMovimiento {
  const vinculada = confirmaciones.some(c => c.movimientoId === movimiento.id);

  if (vinculada && !movimiento.suscripcionId) {
    return ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA;
  }

  if (movimiento.suscripcionId) {
    return ORIGEN_MOVIMIENTO.SUSCRIPCION;
  }

  return ORIGEN_MOVIMIENTO.MANUAL;
}
