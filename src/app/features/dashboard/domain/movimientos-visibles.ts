import type { MensualidadMSI, Movimiento } from '../../../core/models';

import type { TarjetaResumen } from '../components/resumen.models';

export function obtenerMovimientosVisibles(resumen: readonly TarjetaResumen[], movimientos: readonly Movimiento[]) {
  const resumenPorPeriodo = new Map(resumen.map(r => [r.periodo.id, r]));

  return movimientos
    .filter(m => resumenPorPeriodo.has(m.periodoId))
    .map(m => ({
      movimiento: m,
      resumen: resumenPorPeriodo.get(m.periodoId)!,
    }))
    .sort((a, b) => a.movimiento.fecha.localeCompare(b.movimiento.fecha));
}

export function obtenerMensualidadesVisibles(
  resumen: readonly TarjetaResumen[],
  mensualidades: readonly MensualidadMSI[],
) {
  const resumenPorPeriodo = new Map(resumen.map(r => [r.periodo.id, r]));

  return mensualidades
    .filter(m => resumenPorPeriodo.has(m.periodoId))
    .map(m => ({
      mensualidad: m,
      resumen: resumenPorPeriodo.get(m.periodoId)!,
    }))
    .sort((a, b) => a.resumen.tarjeta.nombre.localeCompare(b.resumen.tarjeta.nombre));
}
