import { FRECUENCIA_MENSUAL } from '../../../core/models';
import type { Suscripcion } from '../../../core/models';
import { permiteProyeccion } from './estado-suscripcion';

/** Proyecciones informativas. Nunca crean movimientos ni alteran IndexedDB. */
export interface CobroProyectado {
  suscripcionId: string;
  tarjetaId: string;
  fecha: string;
  montoCentavos: number;
}

function fechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [a, m, d] = fecha.split('-').map(Number);
  const comprobacion = new Date(Date.UTC(a, m - 1, d));
  return comprobacion.getUTCFullYear() === a && comprobacion.getUTCMonth() + 1 === m && comprobacion.getUTCDate() === d;
}

function siguiente(fecha: string, anual: boolean, diaAncla: number): string {
  const [a, m] = fecha.split('-').map(Number);
  const indice = a * 12 + m - 1 + (anual ? 12 : 1);
  const anio = Math.floor(indice / 12);
  const mes = (indice % 12) + 1;
  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return `${anio}-${String(mes).padStart(2, '0')}-${String(Math.min(diaAncla, ultimoDia)).padStart(2, '0')}`;
}

export function proyectarSuscripcion(s: Suscripcion, cantidad: number): CobroProyectado[] {
  if (!Number.isInteger(cantidad) || cantidad < 0 || cantidad > 120) throw new Error('Cantidad invalida');
  if (!fechaValida(s.proximoCobro) || !Number.isSafeInteger(s.montoCentavos) || s.montoCentavos <= 0) {
    throw new Error('Suscripcion invalida');
  }
  if (s.frecuencia !== FRECUENCIA_MENSUAL.MENSUAL && s.frecuencia !== FRECUENCIA_MENSUAL.ANUAL) {
    throw new Error('Frecuencia invalida');
  }
  if (!permiteProyeccion(s)) return [];

  const diaAncla = Number(s.proximoCobro.slice(-2));
  const cobros: CobroProyectado[] = [];
  let fecha = s.proximoCobro;
  for (let i = 0; i < cantidad; i++) {
    cobros.push({ suscripcionId: s.id, tarjetaId: s.tarjetaId, fecha, montoCentavos: s.montoCentavos });
    fecha = siguiente(fecha, s.frecuencia === FRECUENCIA_MENSUAL.ANUAL, diaAncla);
  }
  return cobros;
}
