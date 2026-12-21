import type { Suscripcion } from './suscripcion.model';

/** Returns a planned local calendar date, not a persisted card movement. */
export function fechaCobroMensual(s: Suscripcion, anio: number, mes: number): string | null {
  if (
    !Number.isInteger(anio) ||
    anio < 2000 ||
    anio > 2100 ||
    !Number.isInteger(mes) ||
    mes < 1 ||
    mes > 12 ||
    !Number.isInteger(s.diaCobro) ||
    s.diaCobro < 1 ||
    s.diaCobro > 31 ||
    !Number.isSafeInteger(s.montoCentavos) ||
    s.montoCentavos <= 0 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(s.fechaInicio) ||
    (s.fechaFin !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(s.fechaFin))
  ) {
    throw new Error('Datos de suscripcion invalidos');
  }
  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const dia = Math.min(s.diaCobro, ultimoDia);
  const fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  if (!s.activa || fecha < s.fechaInicio || (s.fechaFin && fecha > s.fechaFin)) return null;
  return fecha;
}

export function proyectarCobros(s: Suscripcion, anio: number, mes: number, cantidad: number): string[] {
  if (!Number.isInteger(cantidad) || cantidad < 0 || cantidad > 120) {
    throw new Error('Cantidad de meses fuera de rango');
  }
  const resultado: string[] = [];
  for (let i = 0; i < cantidad; i++) {
    const indice = anio * 12 + (mes - 1) + i;
    const fecha = fechaCobroMensual(s, Math.floor(indice / 12), (indice % 12) + 1);
    if (fecha !== null) resultado.push(fecha);
  }
  return resultado;
}
