import type { CobroProyectado } from './proyeccion-suscripciones';

/** Stable identity for one scheduled occurrence, independent of display name or amount. */
export function idOcurrencia(suscripcionId: string, fecha: string): string {
  if (!suscripcionId.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw new Error('Identificador de ocurrencia invalido');
  }
  const [a, m, d] = fecha.split('-').map(Number);
  const real = new Date(Date.UTC(a, m - 1, d));
  if (real.getUTCFullYear() !== a || real.getUTCMonth() + 1 !== m || real.getUTCDate() !== d) {
    throw new Error('Fecha de ocurrencia invalida');
  }
  return JSON.stringify([suscripcionId, fecha]);
}

export interface ConfirmacionCobro {
  ocurrenciaId: string;
  movimientoId: string;
}

export function evaluarConfirmacion(
  cobro: CobroProyectado,
  confirmaciones: readonly ConfirmacionCobro[],
): { ocurrenciaId: string; disponible: boolean; movimientoId: string | null } {
  const ocurrenciaId = idOcurrencia(cobro.suscripcionId, cobro.fecha);
  const existente = confirmaciones.find(c => c.ocurrenciaId === ocurrenciaId);
  return {
    ocurrenciaId,
    disponible: existente === undefined,
    movimientoId: existente?.movimientoId ?? null,
  };
}

/** The primary key `id` is the unique scheduled occurrence identity. */
export interface ConfirmacionCobroPersistida {
  id: string;
  suscripcionId: string;
  fechaProgramada: string;
  movimientoId: string;
}
