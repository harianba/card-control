import { TarjetaCredito, PeriodoFacturacion, EstadoPago } from '../../../core/models';
export interface TarjetaResumen {
  tarjeta: TarjetaCredito;
  periodo: PeriodoFacturacion;
  saldo: number;
  pagado: number;
  pendiente: number;
  saldoFavorCentavos: number;
  estado: EstadoPago;
}
export interface RegistrarPago {
  periodoId: string;
  tarjetaId: string;
  monto: number;
}
