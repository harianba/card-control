import { ESTADO_SUSCRIPCION, type EstadoSuscripcion, type Fecha, type Id } from '../../../core/models';

export interface VigenciaEstadoSuscripcion {
  id: Id;
  suscripcionId: Id;
  estado: EstadoSuscripcion;

  /** Primer día en que este estado es aplicable. */
  fechaInicio: Fecha;

  /** Último día de vigencia, inclusive. */
  fechaFin?: Fecha;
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

export function validarVigenciaEstado(vigencia: VigenciaEstadoSuscripcion): void {
  if (
    !vigencia.id.trim() ||
    !vigencia.suscripcionId.trim() ||
    !Object.values(ESTADO_SUSCRIPCION).includes(vigencia.estado) ||
    !fechaValida(vigencia.fechaInicio) ||
    (vigencia.fechaFin !== undefined && !fechaValida(vigencia.fechaFin))
  ) {
    throw new Error('Vigencia de estado inválida.');
  }

  if (vigencia.fechaFin !== undefined && vigencia.fechaFin < vigencia.fechaInicio) {
    throw new Error('El fin de vigencia es anterior al inicio.');
  }
}

export function validarVigenciasEstado(vigencias: readonly VigenciaEstadoSuscripcion[]): void {
  for (const vigencia of vigencias) {
    validarVigenciaEstado(vigencia);
  }

  const porSuscripcion = new Map<string, VigenciaEstadoSuscripcion[]>();

  for (const vigencia of vigencias) {
    const grupo = porSuscripcion.get(vigencia.suscripcionId) ?? [];

    grupo.push(vigencia);

    porSuscripcion.set(vigencia.suscripcionId, grupo);
  }

  for (const grupo of porSuscripcion.values()) {
    const ordenadas = [...grupo].sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

    for (let i = 1; i < ordenadas.length; i++) {
      const anterior = ordenadas[i - 1];
      const actual = ordenadas[i];

      if (anterior.fechaFin === undefined || anterior.fechaFin >= actual.fechaInicio) {
        throw new Error('Existen vigencias de estado superpuestas.');
      }
    }
  }
}

export function obtenerEstadoEnFecha(
  vigencias: readonly VigenciaEstadoSuscripcion[],
  suscripcionId: string,
  fecha: Fecha,
): EstadoSuscripcion | undefined {
  if (!fechaValida(fecha)) {
    throw new Error('Fecha de consulta inválida.');
  }

  return vigencias.find(
    v =>
      v.suscripcionId === suscripcionId && v.fechaInicio <= fecha && (v.fechaFin === undefined || fecha <= v.fechaFin),
  )?.estado;
}

export function estabaActivaEnFecha(
  vigencias: readonly VigenciaEstadoSuscripcion[],
  suscripcionId: string,
  fecha: Fecha,
): boolean {
  return obtenerEstadoEnFecha(vigencias, suscripcionId, fecha) === ESTADO_SUSCRIPCION.ACTIVA;
}
