import type { Fecha, Suscripcion } from '../../../core/models';
import type { ProgramacionSuscripcion } from './programacion-suscripcion';
import type { ConfirmacionCobroPersistida } from './confirmacion-cobros';

import { idOcurrencia } from './confirmacion-cobros';
import { proyectarSuscripcion } from './proyeccion-suscripciones';
import { validarProgramaciones } from './programacion-suscripcion';
import { estabaActivaEnFecha, validarVigenciasEstado, VigenciaEstadoSuscripcion } from './vigencia-estado-suscripcion';

export interface CobroPendiente {
  ocurrenciaId: string;
  suscripcionId: string;
  fechaProgramada: Fecha;
  montoCentavos: number;
  programacionId: string;
}

function diferenciaMeses(inicio: Fecha, fin: Fecha): number {
  const [anioInicio, mesInicio] = inicio.split('-').map(Number);
  const [anioFin, mesFin] = fin.split('-').map(Number);

  return (anioFin - anioInicio) * 12 + (mesFin - mesInicio);
}

export function obtenerOcurrenciasPendientes(
  programaciones: readonly ProgramacionSuscripcion[],
  vigencias: readonly VigenciaEstadoSuscripcion[],
  confirmaciones: readonly ConfirmacionCobroPersistida[],
  fechaReferencia: Fecha,
): CobroPendiente[] {
  // Reutilizamos la validación de fecha existente.
  idOcurrencia('fecha-referencia', fechaReferencia);

  validarProgramaciones(programaciones);
  validarVigenciasEstado(vigencias);


  const confirmadas = new Set(confirmaciones.map(c => c.id));

  const pendientes: CobroPendiente[] = [];

  for (const programacion of programaciones) {
    if (programacion.fechaInicio > fechaReferencia) continue;

    const fechaFin =
      programacion.fechaFin && programacion.fechaFin < fechaReferencia ? programacion.fechaFin : fechaReferencia;

    if (programacion.proximoCobro > fechaFin) continue;

    const meses = diferenciaMeses(programacion.proximoCobro, fechaFin);

    const cantidad = programacion.frecuencia === 'ANUAL' ? Math.floor(meses / 12) + 1 : meses + 1;

    if (cantidad > 120) {
      throw new Error('El historial supera el límite de 120 ocurrencias.');
    }

    const suscripcion: Suscripcion = {
      id: programacion.suscripcionId,
      tarjetaId: '',
      nombre: '',
      montoCentavos: programacion.montoCentavos,
      frecuencia: programacion.frecuencia,
      proximoCobro: programacion.proximoCobro,
      activa: true,
    };

    const ocurrencias = proyectarSuscripcion(suscripcion, cantidad);

    for (const ocurrencia of ocurrencias) {
      if (ocurrencia.fecha < programacion.fechaInicio || ocurrencia.fecha > fechaFin) {
        continue;
      }
      if (!estabaActivaEnFecha(vigencias, programacion.suscripcionId, ocurrencia.fecha)) {
        continue;
      }

      const ocurrenciaId = idOcurrencia(programacion.suscripcionId, ocurrencia.fecha);

      if (confirmadas.has(ocurrenciaId)) continue;

      pendientes.push({
        ocurrenciaId,
        suscripcionId: programacion.suscripcionId,
        fechaProgramada: ocurrencia.fecha,
        montoCentavos: ocurrencia.montoCentavos,
        programacionId: programacion.id,
      });
    }
  }

  return pendientes.sort(
    (a, b) => a.fechaProgramada.localeCompare(b.fechaProgramada) || a.suscripcionId.localeCompare(b.suscripcionId),
  );
}
