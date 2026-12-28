import type { Suscripcion } from '../../../core/models';
import { permiteProyeccion } from './estado-suscripcion';
import { proyectarSuscripcion } from './proyeccion-suscripciones';

export type HorizonteProyeccion = 2 | 6 | 12;

export interface ResumenProyeccion {
  suscripcionId: string;
  nombre: string;
  tarjetaId: string;
  frecuencia: Suscripcion['frecuencia'];
  proximoCobro: string;
  cantidadCobros: number;
  totalCentavos: number;
}

function inicioMesPosterior(fechaReferencia: string, meses: HorizonteProyeccion): string {
  const [anio, mes] = fechaReferencia.split('-').map(Number);

  const fecha = new Date(Date.UTC(anio, mes - 1 + meses, 1));

  return fecha.toISOString().slice(0, 10);
}

export function resumirProyecciones(
  suscripciones: readonly Suscripcion[],
  fechaReferencia: string,
  horizonte: HorizonteProyeccion,
): ResumenProyeccion[] {
  const finExclusivo = inicioMesPosterior(fechaReferencia, horizonte);

  return suscripciones.filter(permiteProyeccion).map(s => {
    const ocurrencias = proyectarSuscripcion(s, horizonte + 1).filter(
      c => c.fecha >= fechaReferencia && c.fecha < finExclusivo,
    );

    return {
      suscripcionId: s.id,
      nombre: s.nombre,
      tarjetaId: s.tarjetaId,
      frecuencia: s.frecuencia,
      proximoCobro: s.proximoCobro,
      cantidadCobros: ocurrencias.length,
      totalCentavos: ocurrencias.reduce((total, c) => total + c.montoCentavos, 0),
    };
  });
}
