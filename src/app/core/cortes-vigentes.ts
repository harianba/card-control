import { crearPeriodo } from './calculos';
import type { ConfiguracionCorte, PeriodoFacturacion, TarjetaCredito } from './models';

export function diaCorteVigente(
  tarjeta: TarjetaCredito,
  anio: number,
  mes: number,
  reglas: ConfiguracionCorte[],
): number {
  const periodo = `${anio}-${String(mes).padStart(2, '0')}`;
  return (
    reglas
      .filter(r => r.tarjetaId === tarjeta.id && r.desdePeriodo <= periodo)
      .sort((a, b) => b.desdePeriodo.localeCompare(a.desdePeriodo))[0]?.diaCorte ?? tarjeta.diaCorte
  );
}

/** Each statement starts the day after the PREVIOUS statement's actual closing date. */
export function crearPeriodoVigente(
  tarjeta: TarjetaCredito,
  anio: number,
  mes: number,
  reglas: ConfiguracionCorte[],
): PeriodoFacturacion {
  const previo = mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 };
  const anterior = crearPeriodo(
    tarjeta.id,
    previo.anio,
    previo.mes,
    diaCorteVigente(tarjeta, previo.anio, previo.mes, reglas),
    tarjeta.diasParaPago,
  );
  const actual = crearPeriodo(tarjeta.id, anio, mes, diaCorteVigente(tarjeta, anio, mes, reglas), tarjeta.diasParaPago);
  const [y, m, d] = anterior.fechaCorte.split('-').map(Number);
  const siguiente = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  return { ...actual, fechaInicio: siguiente };
}

export function periodoDeFechaVigente(
  tarjeta: TarjetaCredito,
  fecha: string,
  reglas: ConfiguracionCorte[],
): PeriodoFacturacion {
  const [anio, mes] = fecha.split('-').map(Number);
  const actual = crearPeriodoVigente(tarjeta, anio, mes, reglas);
  if (fecha <= actual.fechaCorte) return actual;
  return crearPeriodoVigente(tarjeta, mes === 12 ? anio + 1 : anio, mes === 12 ? 1 : mes + 1, reglas);
}
