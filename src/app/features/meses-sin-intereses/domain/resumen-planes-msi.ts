import type { MensualidadMSI, PlanMSI } from '../../../core/models';

export const ESTADO_PLAN_MSI = {
  PROGRAMADO: 'PROGRAMADO',
  EN_CURSO: 'EN_CURSO',
  FINALIZADO: 'FINALIZADO',
} as const;

export type EstadoPlanMSI = (typeof ESTADO_PLAN_MSI)[keyof typeof ESTADO_PLAN_MSI];

export interface ResumenPlanMSI {
  planId: string;
  tarjetaId: string;
  establecimiento: string;

  montoOriginalCentavos: number;
  numeroMeses: number;

  primerPeriodoId: string;
  ultimoPeriodoId: string;

  cuotasAnteriores: number;
  cuotasPeriodo: number;
  cuotasFuturas: number;

  montoPeriodoCentavos: number;
  montoFuturoCentavos: number;

  estado: EstadoPlanMSI;
}

function clavePeriodo(periodoId: string, tarjetaId: string): string {
  const prefijo = `${tarjetaId}-`;

  if (!periodoId.startsWith(prefijo)) {
    throw new Error('El periodo no pertenece a la tarjeta.');
  }

  const periodo = periodoId.slice(prefijo.length);

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo)) {
    throw new Error('Identificador de periodo inválido.');
  }

  return periodo;
}

export function resumirPlanMSI(
  plan: PlanMSI,
  mensualidades: readonly MensualidadMSI[],
  periodoReferencia: string,
): ResumenPlanMSI {
  const referencia = clavePeriodo(periodoReferencia, plan.tarjetaId);
  const cuotas = mensualidades.filter(m => m.planId === plan.id).sort((a, b) => a.numeroPago - b.numeroPago);

  if (cuotas.length !== plan.numeroMeses) {
    throw new Error('El número de mensualidades no coincide con el plan.');
  }

  if (
    !Number.isSafeInteger(plan.montoCentavos) ||
    plan.montoCentavos <= 0 ||
    !Number.isInteger(plan.numeroMeses) ||
    plan.numeroMeses <= 0
  ) {
    throw new Error('Plan MSI inválido.');
  }

  for (let i = 0; i < cuotas.length; i++) {
    if (
      cuotas[i].numeroPago !== i + 1 ||
      !Number.isSafeInteger(cuotas[i].montoCentavos) ||
      cuotas[i].montoCentavos < 0
    ) {
      throw new Error('Mensualidades MSI inválidas.');
    }

    clavePeriodo(cuotas[i].periodoId, plan.tarjetaId);
  }

  const total = cuotas.reduce((suma, cuota) => suma + cuota.montoCentavos, 0);

  if (total !== plan.montoCentavos) {
    throw new Error('Las mensualidades no coinciden con el importe original.');
  }

  if (cuotas[0].periodoId !== plan.primerPeriodoId) {
    throw new Error('El primer periodo no coincide con el plan.');
  }

  const primerPeriodo = clavePeriodo(cuotas[0].periodoId, plan.tarjetaId);
  const ultimoPeriodo = clavePeriodo(cuotas[cuotas.length - 1].periodoId, plan.tarjetaId);

  const cuotasAnteriores = cuotas.filter(cuota => clavePeriodo(cuota.periodoId, plan.tarjetaId) < referencia);

  const cuotasPeriodo = cuotas.filter(cuota => clavePeriodo(cuota.periodoId, plan.tarjetaId) === referencia);

  const cuotasFuturas = cuotas.filter(cuota => clavePeriodo(cuota.periodoId, plan.tarjetaId) > referencia);

  let estado: EstadoPlanMSI;

  if (referencia < primerPeriodo) {
    estado = ESTADO_PLAN_MSI.PROGRAMADO;
  } else if (referencia > ultimoPeriodo) {
    estado = ESTADO_PLAN_MSI.FINALIZADO;
  } else {
    estado = ESTADO_PLAN_MSI.EN_CURSO;
  }

  return {
    planId: plan.id,
    tarjetaId: plan.tarjetaId,
    establecimiento: plan.establecimiento,

    montoOriginalCentavos: plan.montoCentavos,
    numeroMeses: plan.numeroMeses,

    primerPeriodoId: plan.primerPeriodoId,
    ultimoPeriodoId: cuotas[cuotas.length - 1].periodoId,

    cuotasAnteriores: cuotasAnteriores.length,
    cuotasPeriodo: cuotasPeriodo.length,
    cuotasFuturas: cuotasFuturas.length,

    montoPeriodoCentavos: cuotasPeriodo.reduce((suma, cuota) => suma + cuota.montoCentavos, 0),

    montoFuturoCentavos: cuotasFuturas.reduce((suma, cuota) => suma + cuota.montoCentavos, 0),

    estado,
  };
}

export function resumirPlanesMSI(
  planes: readonly PlanMSI[],
  mensualidades: readonly MensualidadMSI[],
  periodoReferencia: string,
): ResumenPlanMSI[] {
  return planes.map(plan => resumirPlanMSI(plan, mensualidades, periodoReferencia));
}
