import { describe, expect, it } from 'vitest';
import type { MensualidadMSI, PlanMSI } from '../../../core/models';
import { obtenerDetalleMensualidadesMSI, POSICION_MENSUALIDAD_MSI } from './detalle-mensualidades-msi';

const plan: PlanMSI = {
  id: 'plan-amazon',
  tarjetaId: 'likeu',
  establecimiento: 'Amazon',
  montoCentavos: 120000,
  numeroMeses: 6,
  fechaCompra: '2026-12-26',
  primerPeriodoId: 'likeu-2027-01',
};

const mensualidades: MensualidadMSI[] = Array.from({ length: 6 }, (_, indice) => ({
  id: `plan-amazon-${indice + 1}`,
  planId: plan.id,
  periodoId: `likeu-2027-${String(indice + 1).padStart(2, '0')}`,
  numeroPago: indice + 1,
  montoCentavos: 20000,
}));

describe('Detalle de mensualidades MSI', () => {
  it('devuelve las mensualidades del plan', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    expect(resultado).toHaveLength(6);
  });

  it('ordena las mensualidades por numeroPago', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, [...mensualidades].reverse(), 'likeu-2027-03');

    expect(resultado.map(cuota => cuota.numeroPago)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('clasifica las mensualidades anteriores', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    expect(resultado[0].posicion).toBe(POSICION_MENSUALIDAD_MSI.ANTERIOR);

    expect(resultado[1].posicion).toBe(POSICION_MENSUALIDAD_MSI.ANTERIOR);
  });

  it('identifica la mensualidad del periodo actual', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    expect(resultado[2].posicion).toBe(POSICION_MENSUALIDAD_MSI.ACTUAL);

    expect(resultado[2].montoCentavos).toBe(20000);
  });

  it('identifica las mensualidades futuras', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    expect(resultado.filter(cuota => cuota.posicion === POSICION_MENSUALIDAD_MSI.FUTURA)).toHaveLength(3);
  });

  it('conserva los importes originales', () => {
    const resultado = obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    const total = resultado.reduce((suma, cuota) => suma + cuota.montoCentavos, 0);

    expect(total).toBe(plan.montoCentavos);
  });

  it('no incluye mensualidades de otros planes', () => {
    const otraMensualidad: MensualidadMSI = {
      id: 'otro-plan-1',
      planId: 'otro-plan',
      periodoId: 'likeu-2027-03',
      numeroPago: 1,
      montoCentavos: 50000,
    };

    const resultado = obtenerDetalleMensualidadesMSI(plan, [...mensualidades, otraMensualidad], 'likeu-2027-03');

    expect(resultado).toHaveLength(6);

    expect(resultado.some(cuota => cuota.id === otraMensualidad.id)).toBe(false);
  });

  it('rechaza periodos de otra tarjeta', () => {
    expect(() => obtenerDetalleMensualidadesMSI(plan, mensualidades, 'bbva-2027-03')).toThrow(
      'El periodo no pertenece a la tarjeta.',
    );
  });

  it('rechaza mensualidades incompletas', () => {
    expect(() => obtenerDetalleMensualidadesMSI(plan, mensualidades.slice(0, 5), 'likeu-2027-03')).toThrow(
      'El número de mensualidades no coincide con el plan.',
    );
  });

  it('no modifica el arreglo original', () => {
    const originales = [...mensualidades];

    obtenerDetalleMensualidadesMSI(plan, mensualidades, 'likeu-2027-03');

    expect(mensualidades).toEqual(originales);
  });
});
