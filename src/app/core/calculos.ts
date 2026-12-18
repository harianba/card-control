import { MensualidadMSI, Movimiento, PagoTarjeta, PeriodoFacturacion, PlanMSI, EstadoPago } from './models';

export function centavos(pesos: number): number {
  if (!Number.isFinite(pesos) || pesos < 0) throw new Error('Monto invalido');
  return Math.round((pesos + Number.EPSILON) * 100);
}
export function distribuirMSI(totalCentavos: number, meses: number): number[] {
  if (!Number.isSafeInteger(totalCentavos) || totalCentavos < 0 || !Number.isInteger(meses) || meses < 1 || meses > 120)
    throw new Error('Plan MSI invalido');
  const base = Math.floor(totalCentavos / meses);
  return Array.from({ length: meses }, (_, i) => (i === meses - 1 ? totalCentavos - base * (meses - 1) : base));
}
function fechaUTC(fecha: string): Date {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function sumarDias(fecha: string, dias: number): string {
  const d = fechaUTC(fecha);
  d.setUTCDate(d.getUTCDate() + dias);
  return iso(d);
}
function fechaCorte(anio: number, mes: number, dia: number): string {
  if (!Number.isInteger(dia) || dia < 1 || dia > 31) throw new Error('Dia de corte invalido');
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return `${anio}-${String(mes).padStart(2, '0')}-${String(Math.min(dia, ultimo)).padStart(2, '0')}`;
}
export function crearPeriodo(
  tarjetaId: string,
  anio: number,
  mes: number,
  diaCorte: number,
  diasParaPago: number,
): PeriodoFacturacion {
  if (!Number.isInteger(mes) || mes < 1 || mes > 12 || !Number.isInteger(diasParaPago) || diasParaPago < 0)
    throw new Error('Periodo invalido');
  const anterior = mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 };
  const corteAnterior = fechaCorte(anterior.anio, anterior.mes, diaCorte);
  const corte = fechaCorte(anio, mes, diaCorte);
  return {
    id: `${tarjetaId}-${anio}-${String(mes).padStart(2, '0')}`,
    tarjetaId,
    anio,
    mes,
    fechaInicio: sumarDias(corteAnterior, 1),
    fechaCorte: corte,
    fechaLimitePago: sumarDias(corte, diasParaPago),
  };
}
export function periodoDeFecha(
  tarjetaId: string,
  fecha: string,
  diaCorte: number,
  diasParaPago: number,
): PeriodoFacturacion {
  const [anio, mes] = fecha.split('-').map(Number);
  const actual = crearPeriodo(tarjetaId, anio, mes, diaCorte, diasParaPago);
  if (fecha <= actual.fechaCorte) return actual;
  return crearPeriodo(tarjetaId, mes === 12 ? anio + 1 : anio, mes === 12 ? 1 : mes + 1, diaCorte, diasParaPago);
}
export function generarMensualidades(plan: PlanMSI, periodos: PeriodoFacturacion[]): MensualidadMSI[] {
  const inicio = periodos.findIndex(p => p.id === plan.primerPeriodoId && p.tarjetaId === plan.tarjetaId);
  if (inicio < 0 || periodos.length - inicio < plan.numeroMeses)
    throw new Error('Faltan periodos consecutivos para MSI');
  const montos = distribuirMSI(plan.montoCentavos, plan.numeroMeses);
  return montos.map((montoCentavos, i) => ({
    id: `${plan.id}-${i + 1}`,
    planId: plan.id,
    periodoId: periodos[inicio + i].id,
    numeroPago: i + 1,
    montoCentavos,
  }));
}
export function calcularSaldoPeriodo(
  periodoId: string,
  movimientos: Movimiento[],
  mensualidades: MensualidadMSI[],
): number {
  return (
    movimientos.filter(m => m.periodoId === periodoId).reduce((s, m) => s + m.montoCentavos, 0) +
    mensualidades.filter(m => m.periodoId === periodoId).reduce((s, m) => s + m.montoCentavos, 0)
  );
}
export function calcularSaldoPendiente(periodoId: string, saldo: number, pagos: PagoTarjeta[]): number {
  return saldo - pagos.filter(p => p.periodoId === periodoId).reduce((s, p) => s + p.montoCentavos, 0);
}
export function determinarEstadoPago(saldo: number, pagado: number, limite: string, hoy: string): EstadoPago {
  if (saldo <= 0 && pagado === 0) return 'SIN_CARGOS';
  if (pagado >= saldo) return 'LIQUIDADO';
  if (hoy > limite) return 'VENCIDO';
  return pagado > 0 ? 'PARCIAL' : 'PENDIENTE';
}
export function calcularDeudaTotal(
  periodos: PeriodoFacturacion[],
  movimientos: Movimiento[],
  mensualidades: MensualidadMSI[],
  pagos: PagoTarjeta[],
  cuotasFuturas: MensualidadMSI[],
): number {
  return (
    periodos.reduce(
      (s, p) => s + calcularSaldoPendiente(p.id, calcularSaldoPeriodo(p.id, movimientos, mensualidades), pagos),
      0,
    ) + cuotasFuturas.reduce((s, m) => s + m.montoCentavos, 0)
  );
}
