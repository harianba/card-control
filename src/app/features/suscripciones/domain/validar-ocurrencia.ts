import type { Suscripcion } from '../../../core/models';
import { FRECUENCIA_MENSUAL } from '../../../core/models';
import { idOcurrencia } from './confirmacion-cobros';
import { proyectarSuscripcion } from './proyeccion-suscripciones';

export function validarOcurrencia(suscripcion: Suscripcion, fechaProgramada: string): void {
  // Valida tanto el formato como la existencia real de la fecha.
  idOcurrencia(suscripcion.id, fechaProgramada);

  const [anio, mes] = fechaProgramada.split('-').map(Number);
  const [anioInicio, mesInicio] = suscripcion.proximoCobro.split('-').map(Number);

  const diferenciaMeses = (anio - anioInicio) * 12 + (mes - mesInicio);

  if (diferenciaMeses < 0) {
    throw new Error('La ocurrencia es anterior al próximo cobro.');
  }

  const anual = suscripcion.frecuencia === FRECUENCIA_MENSUAL.ANUAL;

  if (anual && diferenciaMeses % 12 !== 0) {
    throw new Error('La fecha no corresponde a una ocurrencia programada.');
  }

  const indice = anual ? diferenciaMeses / 12 : diferenciaMeses;

  if (indice >= 120) {
    throw new Error('La ocurrencia excede el horizonte permitido.');
  }

  const ocurrencias = proyectarSuscripcion(suscripcion, indice + 1);

  if (ocurrencias[indice]?.fecha !== fechaProgramada) {
    throw new Error('La fecha no corresponde a una ocurrencia programada.');
  }
}
