import { describe, expect, it } from 'vitest';

import type { MensualidadMSI, PlanMSI } from '../../../core/models';

import { ESTADO_PLAN_MSI, resumirPlanMSI, resumirPlanesMSI } from './resumen-planes-msi';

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

describe('Resumen de planes MSI', () => {
  it('identifica un plan programado', () => {
    const resultado = resumirPlanMSI(plan, mensualidades, 'likeu-2026-12');

    expect(resultado.estado).toBe(ESTADO_PLAN_MSI.PROGRAMADO);

    expect(resultado.cuotasFuturas).toBe(6);
    expect(resultado.montoFuturoCentavos).toBe(120000);
  });

  it('identifica un plan en curso', () => {
    const resultado = resumirPlanMSI(plan, mensualidades, 'likeu-2027-03');

    expect(resultado.estado).toBe(ESTADO_PLAN_MSI.EN_CURSO);

    expect(resultado.cuotasAnteriores).toBe(2);
    expect(resultado.cuotasPeriodo).toBe(1);
    expect(resultado.cuotasFuturas).toBe(3);

    expect(resultado.montoPeriodoCentavos).toBe(20000);
    expect(resultado.montoFuturoCentavos).toBe(60000);
  });

  it('identifica un plan finalizado por calendario', () => {
    const resultado = resumirPlanMSI(plan, mensualidades, 'likeu-2027-07');

    expect(resultado.estado).toBe(ESTADO_PLAN_MSI.FINALIZADO);

    expect(resultado.cuotasFuturas).toBe(0);
    expect(resultado.montoFuturoCentavos).toBe(0);
  });

  it('conserva el importe original', () => {
    const resultado = resumirPlanMSI(plan, mensualidades, 'likeu-2027-01');

    expect(resultado.montoOriginalCentavos).toBe(120000);
    expect(resultado.numeroMeses).toBe(6);
  });

  it('identifica el primer y último periodo', () => {
    const resultado = resumirPlanMSI(plan, mensualidades, 'likeu-2027-01');

    expect(resultado.primerPeriodoId).toBe('likeu-2027-01');
    expect(resultado.ultimoPeriodoId).toBe('likeu-2027-06');
  });

  it('rechaza mensualidades incompletas', () => {
    expect(() => resumirPlanMSI(plan, mensualidades.slice(0, 5), 'likeu-2027-03')).toThrow(
      'El número de mensualidades no coincide con el plan.',
    );
  });

  it('rechaza importes inconsistentes', () => {
    const incorrectas = mensualidades.map((cuota, indice) =>
      indice === 0 ? { ...cuota, montoCentavos: 10000 } : cuota,
    );

    expect(() => resumirPlanMSI(plan, incorrectas, 'likeu-2027-03')).toThrow(
      'Las mensualidades no coinciden con el importe original.',
    );
  });

  it('resume varios planes', () => {
    const resultado = resumirPlanesMSI([plan], mensualidades, 'likeu-2027-03');

    expect(resultado).toHaveLength(1);
    expect(resultado[0].planId).toBe('plan-amazon');
  });
});
