import { describe, expect, it } from 'vitest';
import { ESTADO_SUSCRIPCION, type Suscripcion } from '../../../core/models';
import { obtenerEstadoSuscripcion, permiteProyeccion, puedeTransicionar } from './estado-suscripcion';

const suscripcion: Suscripcion = {
  id: 's1',
  tarjetaId: 't1',
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
  activa: true,
};

describe('Estado de suscripción', () => {
  it('interpreta registros anteriores activos', () => {
    expect(obtenerEstadoSuscripcion(suscripcion)).toBe(ESTADO_SUSCRIPCION.ACTIVA);
  });

  it('interpreta registros anteriores inactivos como suspendidos', () => {
    expect(
      obtenerEstadoSuscripcion({
        ...suscripcion,
        activa: false,
      }),
    ).toBe(ESTADO_SUSCRIPCION.SUSPENDIDA);
  });

  it('prioriza el nuevo estado cuando existe', () => {
    expect(
      obtenerEstadoSuscripcion({
        ...suscripcion,
        estado: ESTADO_SUSCRIPCION.PENDIENTE,
      }),
    ).toBe(ESTADO_SUSCRIPCION.PENDIENTE);
  });

  it('solo proyecta suscripciones activas', () => {
    expect(permiteProyeccion(suscripcion)).toBe(true);

    expect(
      permiteProyeccion({
        ...suscripcion,
        estado: ESTADO_SUSCRIPCION.SUSPENDIDA,
      }),
    ).toBe(false);
  });

  it('permite activar una suscripción pendiente', () => {
    expect(puedeTransicionar(ESTADO_SUSCRIPCION.PENDIENTE, ESTADO_SUSCRIPCION.ACTIVA)).toBe(true);
  });

  it('permite suspender y reactivar', () => {
    expect(puedeTransicionar(ESTADO_SUSCRIPCION.ACTIVA, ESTADO_SUSCRIPCION.SUSPENDIDA)).toBe(true);

    expect(puedeTransicionar(ESTADO_SUSCRIPCION.SUSPENDIDA, ESTADO_SUSCRIPCION.ACTIVA)).toBe(true);
  });

  it('impide reactivar una suscripción cancelada', () => {
    expect(puedeTransicionar(ESTADO_SUSCRIPCION.CANCELADA, ESTADO_SUSCRIPCION.ACTIVA)).toBe(false);
  });

  it('excluye suscripciones pendientes de las proyecciones', () => {
    const pendiente = {
      ...suscripcion,
      estado: ESTADO_SUSCRIPCION.PENDIENTE,
      activa: false,
    };

    expect(permiteProyeccion(pendiente)).toBe(false);
  });
});
