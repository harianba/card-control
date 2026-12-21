import { describe, expect, it } from 'vitest';
import { DashboardQueryService } from './dashboard-query.service';
import type { TarjetaCredito, Movimiento, PagoTarjeta } from '../../../core/models';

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
  id: 'm1',
  tarjetaId: 't1',
  periodoId: 't1-2027-01',
  tipo: 'COMPRA',
  establecimiento: 'Tienda',
  montoCentavos: 300000,
  fecha: '2027-01-05',
};
const pago: PagoTarjeta = {
  id: 'p1',
  tarjetaId: 't1',
  periodoId: 't1-2027-01',
  fecha: '2027-01-18',
  montoCentavos: 350000,
};

describe('Saldo a favor en el resumen mensual', () => {
  it('muestra deuda cero y crédito de $500 sin alterar el saldo facturado', () => {
    const [resultado] = service.calcularResumen([tarjeta], [compra], [], [pago], 2027, 1, '2027-01-20', [], [], []);
    expect(resultado.saldo).toBe(300000);
    expect(resultado.pagado).toBe(350000);
    expect(resultado.pendiente).toBe(0);
    expect(resultado.saldoFavorCentavos).toBe(50000);
    expect(resultado.estado).toBe('LIQUIDADO');
  });
  it('no muestra crédito en el periodo siguiente', () => {
    const [resultado] = service.calcularResumen([tarjeta], [compra], [], [pago], 2027, 2, '2027-02-20', [], [], []);
    expect(resultado.saldoFavorCentavos).toBe(0);
  });
});
