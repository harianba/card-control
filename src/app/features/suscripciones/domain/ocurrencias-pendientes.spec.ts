import { describe, expect, it } from 'vitest';

import type { ProgramacionSuscripcion } from './programacion-suscripcion';
import type { ConfirmacionCobroPersistida } from './confirmacion-cobros';

import { idOcurrencia } from './confirmacion-cobros';
import { obtenerOcurrenciasPendientes } from './ocurrencias-pendientes';
import { VigenciaEstadoSuscripcion } from './vigencia-estado-suscripcion';
import { ESTADO_SUSCRIPCION } from '../../../core/models';

const diciembre: ProgramacionSuscripcion = {
  id: 'netflix-diciembre',
  suscripcionId: 'netflix',
  fechaInicio: '2026-12-01',
  fechaFin: '2027-01-09',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2026-12-10',
};

const enero: ProgramacionSuscripcion = {
  id: 'netflix-enero',
  suscripcionId: 'netflix',
  fechaInicio: '2027-01-10',
  montoCentavos: 21900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
};

const vigenciasActivas: VigenciaEstadoSuscripcion[] = [
  {
    id: 'netflix-activa',
    suscripcionId: 'netflix',
    estado: ESTADO_SUSCRIPCION.ACTIVA,
    fechaInicio: '2026-12-01',
  },
];

describe('Ocurrencias históricas pendientes', () => {
  it('conserva importes históricos por programación', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigenciasActivas, [], '2027-01-15');

    expect(pendientes).toHaveLength(2);

    expect(pendientes.map(p => p.montoCentavos)).toEqual([19900, 21900]);
  });

  it('excluye ocurrencias confirmadas', () => {
    const confirmaciones: ConfirmacionCobroPersistida[] = [
      {
        id: idOcurrencia('netflix', '2026-12-10'),
        suscripcionId: 'netflix',
        fechaProgramada: '2026-12-10',
        movimientoId: 'movimiento-diciembre',
      },
    ];

    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigenciasActivas, confirmaciones, '2027-01-15');
    expect(pendientes).toHaveLength(1);
    expect(pendientes[0].fechaProgramada).toBe('2027-01-10');
  });

  it('no genera ocurrencias futuras', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigenciasActivas, [], '2026-12-05');

    expect(pendientes).toHaveLength(0);
  });

  it('respeta el fin de vigencia', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre], vigenciasActivas, [], '2027-03-15');

    expect(pendientes).toHaveLength(1);
    expect(pendientes[0].fechaProgramada).toBe('2026-12-10');
  });

  it('genera ocurrencias anuales correctamente', () => {
    const anual: ProgramacionSuscripcion = {
      id: 'costco-inicial',
      suscripcionId: 'costco',
      fechaInicio: '2026-02-10',
      montoCentavos: 50000,
      frecuencia: 'ANUAL',
      proximoCobro: '2026-02-10',
    };

    const vigenciasCostco: VigenciaEstadoSuscripcion[] = [
      {
        id: 'costco-activa',
        suscripcionId: 'costco',
        estado: ESTADO_SUSCRIPCION.ACTIVA,
        fechaInicio: '2026-02-10',
      },
    ];

    const pendientes = obtenerOcurrenciasPendientes([anual], vigenciasCostco, [], '2028-03-01');

    expect(pendientes.map(p => p.fechaProgramada)).toEqual(['2026-02-10', '2027-02-10', '2028-02-10']);
  });

  it('rechaza programaciones superpuestas', () => {
    expect(() =>
      obtenerOcurrenciasPendientes(
        [
          diciembre,
          {
            ...enero,
            fechaInicio: '2027-01-01',
          },
        ],
        vigenciasActivas,
        [],
        '2027-01-15',
      ),
    ).toThrow('Existen programaciones con vigencias superpuestas.');
  });

  it('rechaza fechas de referencia inválidas', () => {
    expect(() => obtenerOcurrenciasPendientes([diciembre], vigenciasActivas, [], '2027-02-30')).toThrow();
  });

  it('excluye ocurrencias durante una suspensión', () => {
    const vigencias: VigenciaEstadoSuscripcion[] = [
      {
        id: 'activa-1',
        suscripcionId: 'netflix',
        estado: ESTADO_SUSCRIPCION.ACTIVA,
        fechaInicio: '2026-12-01',
        fechaFin: '2026-12-31',
      },
      {
        id: 'suspendida',
        suscripcionId: 'netflix',
        estado: ESTADO_SUSCRIPCION.SUSPENDIDA,
        fechaInicio: '2027-01-01',
        fechaFin: '2027-01-31',
      },
    ];

    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigencias, [], '2027-01-15');

    expect(pendientes.map(p => p.fechaProgramada)).toEqual(['2026-12-10']);
  });

  it('conserva pendientes anteriores a una cancelación', () => {
    const vigencias: VigenciaEstadoSuscripcion[] = [
      {
        id: 'activa',
        suscripcionId: 'netflix',
        estado: ESTADO_SUSCRIPCION.ACTIVA,
        fechaInicio: '2026-12-01',
        fechaFin: '2026-12-31',
      },
      {
        id: 'cancelada',
        suscripcionId: 'netflix',
        estado: ESTADO_SUSCRIPCION.CANCELADA,
        fechaInicio: '2027-01-01',
      },
    ];

    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigencias, [], '2027-01-15');

    expect(pendientes).toHaveLength(1);
    expect(pendientes[0].fechaProgramada).toBe('2026-12-10');
  });

  it('no genera pendientes sin vigencias conocidas', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], [], [], '2027-01-15');

    expect(pendientes).toHaveLength(0);
  });

  it('incluye únicamente ocurrencias hasta la fecha de referencia', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], vigenciasActivas, [], '2026-12-15');

    expect(pendientes.map(p => p.fechaProgramada)).toEqual(['2026-12-10']);
  });
});
