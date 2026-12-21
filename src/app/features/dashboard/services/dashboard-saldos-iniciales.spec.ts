import { describe, expect, it } from 'vitest';
import { DashboardQueryService } from './dashboard-query.service';
import type { TarjetaCredito, Movimiento, MensualidadMSI, PagoTarjeta } from '../../../core/models';
import type { SaldoInicial } from '../../saldos-iniciales/domain/saldo-inicial.model';
import { TarjetaResumen } from '../components/resumen.models';

const service = new DashboardQueryService();
const tarjeta: TarjetaCredito = {
  id: 't1',
  nombre: 'BBVA',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};
const compra: Movimiento = {
  id: 'c1',
  tarjetaId: 't1',
  periodoId: 't1-2027-01',
  tipo: 'COMPRA',
  establecimiento: 'Tienda',
  montoCentavos: 100000,
  fecha: '2027-01-05',
};
const cuota: MensualidadMSI = {
  id: 'm1',
  planId: 'plan1',
  periodoId: 't1-2027-01',
  numeroPago: 1,
  montoCentavos: 50000,
};
const apertura: SaldoInicial = {
  id: 't1:t1-2027-01',
  tarjetaId: 't1',
  periodoId: 't1-2027-01',
  fechaRegistro: '2027-01-15',
  montoCentavos: 350000,
};
function consultar(
  anio: number,
  mes: number,
  pagos: PagoTarjeta[] = [],
  saldos: SaldoInicial[] = [apertura],
): TarjetaResumen {
  return service.calcularResumen([tarjeta], [compra], [cuota], pagos, anio, mes, '2027-01-20', [], [], saldos)[0];
}
describe('Saldo inicial en el dashboard', () => {
  it('suma apertura, compras y MSI una sola vez', () => {
    const resultado = consultar(2027, 1);
    expect(resultado.saldo).toBe(500000);
    expect(resultado.pendiente).toBe(500000);
  });
  it('descuenta un pago parcial', () => {
    const pago: PagoTarjeta = {
      id: 'p1',
      tarjetaId: 't1',
      periodoId: 't1-2027-01',
      fecha: '2027-01-18',
      montoCentavos: 200000,
    };
    expect(consultar(2027, 1, [pago]).pendiente).toBe(300000);
  });
  it('no arrastra el ajuste al periodo siguiente', () => {
    expect(consultar(2027, 2).saldo).toBe(0);
  });
  it('mantiene comportamiento original sin apertura', () => {
    expect(consultar(2027, 1, [], []).saldo).toBe(150000);
  });
});
