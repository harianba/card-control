import type { Fecha, FrecuenciaMensual, Id } from '../../../core/models';
import { FRECUENCIA_MENSUAL } from '../../../core/models';

export interface ProgramacionSuscripcion {
  id: Id;
  suscripcionId: Id;

  /** Primer día en que esta programación es aplicable. */
  fechaInicio: Fecha;

  /** Último día de vigencia, inclusive. */
  fechaFin?: Fecha;

  montoCentavos: number;
  frecuencia: FrecuenciaMensual;

  /** Primera ocurrencia prevista bajo esta programación. */
  proximoCobro: Fecha;
}

function fechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;

  const [anio, mes, dia] = fecha.split('-').map(Number);
  const comprobacion = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    comprobacion.getUTCFullYear() === anio &&
    comprobacion.getUTCMonth() + 1 === mes &&
    comprobacion.getUTCDate() === dia
  );
}

export function validarProgramacion(programacion: ProgramacionSuscripcion): void {
  if (
    !programacion.id.trim() ||
    !programacion.suscripcionId.trim() ||
    !fechaValida(programacion.fechaInicio) ||
    !fechaValida(programacion.proximoCobro) ||
    (programacion.fechaFin !== undefined && !fechaValida(programacion.fechaFin)) ||
    !Number.isSafeInteger(programacion.montoCentavos) ||
    programacion.montoCentavos <= 0 ||
    !Object.values(FRECUENCIA_MENSUAL).includes(programacion.frecuencia)
  ) {
    throw new Error('Programación de suscripción inválida.');
  }

  if (programacion.fechaFin !== undefined && programacion.fechaFin < programacion.fechaInicio) {
    throw new Error('El fin de vigencia es anterior al inicio.');
  }

  if (programacion.proximoCobro < programacion.fechaInicio) {
    throw new Error('El próximo cobro no puede ser anterior al inicio de vigencia.');
  }
}

export function validarProgramaciones(programaciones: readonly ProgramacionSuscripcion[]): void {
  for (const programacion of programaciones) {
    validarProgramacion(programacion);
  }

  const porSuscripcion = new Map<string, ProgramacionSuscripcion[]>();

  for (const programacion of programaciones) {
    const grupo = porSuscripcion.get(programacion.suscripcionId) ?? [];
    grupo.push(programacion);
    porSuscripcion.set(programacion.suscripcionId, grupo);
  }

  for (const grupo of porSuscripcion.values()) {
    const ordenadas = [...grupo].sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

    for (let i = 1; i < ordenadas.length; i++) {
      const anterior = ordenadas[i - 1];
      const actual = ordenadas[i];

      if (anterior.fechaFin === undefined || anterior.fechaFin >= actual.fechaInicio) {
        throw new Error('Existen programaciones con vigencias superpuestas.');
      }
    }
  }
}

export function obtenerProgramacionVigente(
  programaciones: readonly ProgramacionSuscripcion[],
  suscripcionId: string,
  fecha: Fecha,
): ProgramacionSuscripcion | undefined {
  if (!fechaValida(fecha)) {
    throw new Error('Fecha de consulta inválida.');
  }

  return programaciones.find(
    p =>
      p.suscripcionId === suscripcionId && p.fechaInicio <= fecha && (p.fechaFin === undefined || fecha <= p.fechaFin),
  );
}
