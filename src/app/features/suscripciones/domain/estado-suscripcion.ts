import { ESTADO_SUSCRIPCION, type EstadoSuscripcion, type Suscripcion } from '../../../core/models';

export function obtenerEstadoSuscripcion(suscripcion: Suscripcion): EstadoSuscripcion {
  if (suscripcion.estado) {
    return suscripcion.estado;
  }

  return suscripcion.activa ? ESTADO_SUSCRIPCION.ACTIVA : ESTADO_SUSCRIPCION.SUSPENDIDA;
}

export function permiteProyeccion(suscripcion: Suscripcion): boolean {
  return obtenerEstadoSuscripcion(suscripcion) === ESTADO_SUSCRIPCION.ACTIVA;
}

export function puedeTransicionar(actual: EstadoSuscripcion, siguiente: EstadoSuscripcion): boolean {
  const transiciones: Record<EstadoSuscripcion, readonly EstadoSuscripcion[]> = {
    PENDIENTE: [ESTADO_SUSCRIPCION.ACTIVA, ESTADO_SUSCRIPCION.CANCELADA],
    ACTIVA: [ESTADO_SUSCRIPCION.SUSPENDIDA, ESTADO_SUSCRIPCION.CANCELADA],
    SUSPENDIDA: [ESTADO_SUSCRIPCION.ACTIVA, ESTADO_SUSCRIPCION.CANCELADA],
    CANCELADA: [],
  };

  return transiciones[actual].includes(siguiente);
}
