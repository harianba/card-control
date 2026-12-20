import { Injectable } from '@angular/core';
import {
  calcularSaldoPendiente,
  calcularSaldoPeriodo,
  crearPeriodo,
  determinarEstadoPago,
} from '../../../core/calculos';
import { MensualidadMSI, Movimiento, PagoTarjeta, TarjetaCredito } from '../../../core/models';
import { TarjetaResumen } from '../components/resumen.models';

@Injectable({ providedIn: 'root' })
export class DashboardQueryService {
  calcularResumen(
    tarjetas: TarjetaCredito[],
    movimientos: Movimiento[],
    mensualidades: MensualidadMSI[],
    pagos: PagoTarjeta[],
    anio: number,
    mes: number,
    hoy: string,
  ): TarjetaResumen[] {
    return tarjetas.map(tarjeta => {
      const periodo = crearPeriodo(tarjeta.id, anio, mes, tarjeta.diaCorte, tarjeta.diasParaPago);
      const saldo = calcularSaldoPeriodo(periodo.id, movimientos, mensualidades);
      const pagado = pagos.filter(p => p.periodoId === periodo.id).reduce((s, p) => s + p.montoCentavos, 0);
      return {
        tarjeta,
        periodo,
        saldo,
        pagado,
        pendiente: calcularSaldoPendiente(periodo.id, saldo, pagos),
        estado: determinarEstadoPago(saldo, pagado, periodo.fechaLimitePago, hoy),
      };
    });
  }
}
