export type Id = string;
export type Fecha = string; // YYYY-MM-DD, calendario local
export interface TarjetaCredito {
  id: Id;
  nombre: string;
  banco: string;
  color: string;
  diaCorte: number;
  diasParaPago: number;
  activa: boolean;
}
export interface PeriodoFacturacion {
  id: Id;
  tarjetaId: Id;
  anio: number;
  mes: number;
  fechaInicio: Fecha;
  fechaCorte: Fecha;
  fechaLimitePago: Fecha;
}
export type TipoMovimiento = 'COMPRA' | 'SUSCRIPCION' | 'AJUSTE';
export interface Movimiento {
  id: Id;
  tarjetaId: Id;
  periodoId: Id;
  tipo: TipoMovimiento;
  establecimiento: string;
  montoCentavos: number;
  fecha: Fecha;
  suscripcionId?: Id;
}
export interface PlanMSI {
  id: Id;
  tarjetaId: Id;
  establecimiento: string;
  montoCentavos: number;
  numeroMeses: number;
  fechaCompra: Fecha;
  primerPeriodoId: Id;
}
export interface MensualidadMSI {
  id: Id;
  planId: Id;
  periodoId: Id;
  numeroPago: number;
  montoCentavos: number;
}

export interface Suscripcion {
  id: Id;
  tarjetaId: Id;
  nombre: string;
  montoCentavos: number;
  frecuencia: FrecuenciaMensual;
  proximoCobro: Fecha;
  activa: boolean;
  estado?: EstadoSuscripcion;
}

export interface PagoTarjeta {
  id: Id;
  tarjetaId: Id;
  periodoId: Id;
  fecha: Fecha;
  montoCentavos: number;
}
export const FRECUENCIA_MENSUAL = {
  MENSUAL: 'MENSUAL',
  ANUAL: 'ANUAL',
} as const;

export type FrecuenciaMensual = (typeof FRECUENCIA_MENSUAL)[keyof typeof FRECUENCIA_MENSUAL];

export const ESTADO_SUSCRIPCION = {
  PENDIENTE: 'PENDIENTE',
  ACTIVA: 'ACTIVA',
  SUSPENDIDA: 'SUSPENDIDA',
  CANCELADA: 'CANCELADA',
} as const;

export type EstadoSuscripcion = (typeof ESTADO_SUSCRIPCION)[keyof typeof ESTADO_SUSCRIPCION];

export type EstadoPago = 'SIN_CARGOS' | 'PENDIENTE' | 'PARCIAL' | 'LIQUIDADO' | 'VENCIDO';

/** Fecha real de vencimiento confirmada por el banco para un corte específico. */
export interface VencimientoPeriodo {
  id: string; // Igual al id del periodo, p. ej. t1-2027-01
  tarjetaId: string;
  fechaLimitePago: string; // YYYY-MM-DD
}

/** Regla de corte vigente desde el mes del estado de cuenta indicado. */
export interface ConfiguracionCorte {
  id: string;
  tarjetaId: string;
  desdePeriodo: string; // YYYY-MM
  diaCorte: number;
}
