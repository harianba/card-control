import { describe, expect, it } from 'vitest';

import type { ProgramacionSuscripcion } from './programacion-suscripcion';
import type { ConfirmacionCobroPersistida } from './confirmacion-cobros';

import { idOcurrencia } from './confirmacion-cobros';
import { obtenerOcurrenciasPendientes } from './ocurrencias-pendientes';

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

describe('Ocurrencias históricas pendientes', () => {
  it('conserva importes históricos por programación', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], [], '2027-01-15');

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

    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], confirmaciones, '2027-01-15');

    expect(pendientes).toHaveLength(1);
    expect(pendientes[0].fechaProgramada).toBe('2027-01-10');
  });

  it('no genera ocurrencias futuras', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre, enero], [], '2026-12-05');

    expect(pendientes).toHaveLength(0);
  });

  it('respeta el fin de vigencia', () => {
    const pendientes = obtenerOcurrenciasPendientes([diciembre], [], '2027-03-15');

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

    const pendientes = obtenerOcurrenciasPendientes([anual], [], '2028-03-01');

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
        [],
        '2027-01-15',
      ),
    ).toThrow('Existen programaciones con vigencias superpuestas.');
  });

  it('rechaza fechas de referencia inválidas', () => {
    expect(() => obtenerOcurrenciasPendientes([diciembre], [], '2027-02-30')).toThrow();
  });
});
