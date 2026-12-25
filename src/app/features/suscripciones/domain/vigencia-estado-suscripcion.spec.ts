import { describe, expect, it } from 'vitest';

import { ESTADO_SUSCRIPCION } from '../../../core/models';

import {
  estabaActivaEnFecha,
  obtenerEstadoEnFecha,
  validarVigenciaEstado,
  validarVigenciasEstado,
  type VigenciaEstadoSuscripcion,
} from './vigencia-estado-suscripcion';

const activa: VigenciaEstadoSuscripcion = {
  id: 'netflix-activa-1',
  suscripcionId: 'netflix',
  estado: ESTADO_SUSCRIPCION.ACTIVA,
  fechaInicio: '2026-12-01',
  fechaFin: '2026-12-15',
};

const suspendida: VigenciaEstadoSuscripcion = {
  id: 'netflix-suspendida',
  suscripcionId: 'netflix',
  estado: ESTADO_SUSCRIPCION.SUSPENDIDA,
  fechaInicio: '2026-12-16',
  fechaFin: '2026-12-31',
};

const reactivada: VigenciaEstadoSuscripcion = {
  id: 'netflix-activa-2',
  suscripcionId: 'netflix',
  estado: ESTADO_SUSCRIPCION.ACTIVA,
  fechaInicio: '2027-01-01',
};

describe('Vigencias históricas de estado', () => {
  it('acepta vigencias válidas', () => {
    expect(() => validarVigenciaEstado(activa)).not.toThrow();
    expect(() => validarVigenciaEstado(suspendida)).not.toThrow();
  });

  it('rechaza fechas inexistentes', () => {
    expect(() =>
      validarVigenciaEstado({
        ...activa,
        fechaInicio: '2027-02-30',
      }),
    ).toThrow();
  });

  it('rechaza estados desconocidos', () => {
    expect(() =>
      validarVigenciaEstado({
        ...activa,
        estado: 'DESCONOCIDO' as typeof activa.estado,
      }),
    ).toThrow();
  });

  it('rechaza fin anterior al inicio', () => {
    expect(() =>
      validarVigenciaEstado({
        ...activa,
        fechaFin: '2026-11-30',
      }),
    ).toThrow();
  });

  it('acepta intervalos consecutivos', () => {
    expect(() => validarVigenciasEstado([activa, suspendida, reactivada])).not.toThrow();
  });

  it('rechaza intervalos superpuestos', () => {
    expect(() =>
      validarVigenciasEstado([
        activa,
        {
          ...suspendida,
          fechaInicio: '2026-12-15',
        },
      ]),
    ).toThrow('Existen vigencias de estado superpuestas.');
  });

  it('identifica el estado histórico correcto', () => {
    const vigencias = [activa, suspendida, reactivada];

    expect(obtenerEstadoEnFecha(vigencias, 'netflix', '2026-12-10')).toBe(ESTADO_SUSCRIPCION.ACTIVA);

    expect(obtenerEstadoEnFecha(vigencias, 'netflix', '2026-12-20')).toBe(ESTADO_SUSCRIPCION.SUSPENDIDA);
  });

  it('identifica correctamente las fechas activas', () => {
    const vigencias = [activa, suspendida, reactivada];

    expect(estabaActivaEnFecha(vigencias, 'netflix', '2026-12-10')).toBe(true);

    expect(estabaActivaEnFecha(vigencias, 'netflix', '2026-12-20')).toBe(false);

    expect(estabaActivaEnFecha(vigencias, 'netflix', '2027-01-10')).toBe(true);
  });

  it('no asume actividad sin historial', () => {
    expect(estabaActivaEnFecha([], 'netflix', '2026-12-10')).toBe(false);
  });
});
