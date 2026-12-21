import { Injectable } from '@angular/core';

import { calcularSaldoPeriodo, determinarEstadoPago } from '../../../core/calculos';
import { crearPeriodoVigente } from '../../../core/cortes-vigentes';
import type {
  ConfiguracionCorte,
  MensualidadMSI,
  Movimiento,
  PagoTarjeta,
  TarjetaCredito,
  VencimientoPeriodo,
} from '../../../core/models';

import { calcularSaldoAFavor } from '../../saldos-iniciales/domain/saldo-a-favor';
import type { SaldoInicial } from '../../saldos-iniciales/domain/saldo-inicial.model';

import type { TarjetaResumen } from '../components/resumen.models';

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
    vencimientos: VencimientoPeriodo[] = [],
    configuraciones: ConfiguracionCorte[] = [],
    saldosIniciales: SaldoInicial[] = [],
  ): TarjetaResumen[] {
    return tarjetas.map(tarjeta => {
      const estimado = crearPeriodoVigente(tarjeta, anio, mes, configuraciones);
      const fechaReal = vencimientos.find(v => v.id === estimado.id && v.tarjetaId === tarjeta.id)?.fechaLimitePago;
      const periodo = fechaReal ? { ...estimado, fechaLimitePago: fechaReal } : estimado;
      const saldoInicialCentavos = saldosIniciales
        .filter(s => s.tarjetaId === tarjeta.id && s.periodoId === periodo.id)
        .reduce((total, s) => total + s.montoCentavos, 0);
      const saldo = calcularSaldoPeriodo(periodo.id, movimientos, mensualidades) + saldoInicialCentavos;
      const pagado = pagos.filter(p => p.periodoId === periodo.id).reduce((s, p) => s + p.montoCentavos, 0);
      const resultadoSaldo = calcularSaldoAFavor(saldo, pagado);
      return {
        tarjeta,
        periodo,
        saldo,
        pagado,
        pendiente: resultadoSaldo.saldoPendienteCentavos,
        saldoFavorCentavos: resultadoSaldo.saldoFavorCentavos,
        estado: determinarEstadoPago(saldo, pagado, periodo.fechaLimitePago, hoy),
      };
    });
  }
}
