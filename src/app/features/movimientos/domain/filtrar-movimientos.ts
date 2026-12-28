import type { Movimiento } from '../../../core/models';
import type { ConfirmacionCobroPersistida } from '../../suscripciones/domain/confirmacion-cobros';

import { obtenerOrigenMovimiento, type OrigenMovimiento } from './origen-movimiento';

export interface FiltrosMovimientos {
  tarjetaId: string | null;
  periodoId: string | null;
  origen: OrigenMovimiento | null;
}

export interface MovimientoFiltrado {
  movimiento: Movimiento;
  origen: OrigenMovimiento;
}

export function filtrarMovimientos(
  movimientos: readonly Movimiento[],
  confirmaciones: readonly ConfirmacionCobroPersistida[],
  filtros: FiltrosMovimientos,
): MovimientoFiltrado[] {
  return movimientos
    .filter(m => filtros.tarjetaId === null || m.tarjetaId === filtros.tarjetaId)
    .filter(m => filtros.periodoId === null || m.periodoId === filtros.periodoId)
    .map(m => ({
      movimiento: m,
      origen: obtenerOrigenMovimiento(m, confirmaciones),
    }))
    .filter(resultado => filtros.origen === null || resultado.origen === filtros.origen)
    .sort(
      (a, b) => b.movimiento.fecha.localeCompare(a.movimiento.fecha) || a.movimiento.id.localeCompare(b.movimiento.id),
    );
}

export function totalMovimientos(movimientos: readonly MovimientoFiltrado[]): number {
  return movimientos.reduce((total, resultado) => total + resultado.movimiento.montoCentavos, 0);
}
