import { FRECUENCIA_MENSUAL } from '../../../core/models';
import type { ProgramacionSuscripcion } from './programacion-suscripcion';
import { idOcurrencia } from './confirmacion-cobros';
import { proyectarSuscripcion } from './proyeccion-suscripciones';

export function validarOcurrenciaProgramada(programacion: ProgramacionSuscripcion, fechaProgramada: string): void {
  idOcurrencia(programacion.suscripcionId, fechaProgramada);

  if (
    fechaProgramada < programacion.fechaInicio ||
    (programacion.fechaFin !== undefined && fechaProgramada > programacion.fechaFin)
  ) {
    throw new Error('La ocurrencia está fuera de la vigencia.');
  }

  const [anio, mes] = fechaProgramada.split('-').map(Number);
  const [anioInicio, mesInicio] = programacion.proximoCobro.split('-').map(Number);

  const diferenciaMeses = (anio - anioInicio) * 12 + (mes - mesInicio);

  if (diferenciaMeses < 0) {
    throw new Error('La ocurrencia es anterior al próximo cobro.');
  }

  const anual = programacion.frecuencia === FRECUENCIA_MENSUAL.ANUAL;

  if (anual && diferenciaMeses % 12 !== 0) {
    throw new Error('La fecha no corresponde a la programación.');
  }

  const indice = anual ? diferenciaMeses / 12 : diferenciaMeses;

  if (indice >= 120) {
    throw new Error('La ocurrencia excede el límite permitido.');
  }

  const ocurrencias = proyectarSuscripcion(
    {
      id: programacion.suscripcionId,
      tarjetaId: '',
      nombre: '',
      montoCentavos: programacion.montoCentavos,
      frecuencia: programacion.frecuencia,
      proximoCobro: programacion.proximoCobro,
      activa: true,
    },
    indice + 1,
  );

  if (ocurrencias[indice]?.fecha !== fechaProgramada) {
    throw new Error('La fecha no corresponde a la programación.');
  }
}
