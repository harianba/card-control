import type { MensualidadMSI, PlanMSI } from '../../../core/models';

import { clavePeriodo } from './periodo-msi';
import { resumirPlanMSI } from './resumen-planes-msi';

export const POSICION_MENSUALIDAD_MSI = {
  ANTERIOR: 'ANTERIOR',
  ACTUAL: 'ACTUAL',
  FUTURA: 'FUTURA',
} as const;

export type PosicionMensualidadMSI = (typeof POSICION_MENSUALIDAD_MSI)[keyof typeof POSICION_MENSUALIDAD_MSI];

export interface DetalleMensualidadMSI {
  id: string;
  numeroPago: number;
  numeroMeses: number;
  periodoId: string;
  montoCentavos: number;
  posicion: PosicionMensualidadMSI;
}

export function obtenerDetalleMensualidadesMSI(
  plan: PlanMSI,
  mensualidades: readonly MensualidadMSI[],
  periodoReferencia: string,
): DetalleMensualidadMSI[] {
  // Reutiliza las validaciones financieras existentes.
  resumirPlanMSI(plan, mensualidades, periodoReferencia);

  const referencia = clavePeriodo(periodoReferencia, plan.tarjetaId);

  return mensualidades
    .filter(mensualidad => mensualidad.planId === plan.id)
    .sort((a, b) => a.numeroPago - b.numeroPago)
    .map(mensualidad => {
      const periodo = clavePeriodo(mensualidad.periodoId, plan.tarjetaId);

      let posicion: PosicionMensualidadMSI;

      if (periodo < referencia) {
        posicion = POSICION_MENSUALIDAD_MSI.ANTERIOR;
      } else if (periodo === referencia) {
        posicion = POSICION_MENSUALIDAD_MSI.ACTUAL;
      } else {
        posicion = POSICION_MENSUALIDAD_MSI.FUTURA;
      }

      return {
        id: mensualidad.id,
        numeroPago: mensualidad.numeroPago,
        numeroMeses: plan.numeroMeses,
        periodoId: mensualidad.periodoId,
        montoCentavos: mensualidad.montoCentavos,
        posicion,
      };
    });
}
