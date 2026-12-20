import { describe, expect, it } from 'vitest';
import { DashboardQueryService } from './dashboard-query.service';
import { TarjetaCredito, Movimiento, MensualidadMSI, PagoTarjeta } from '../../../core/models';

describe('DashboardQueryService', () => {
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
    periodoId: 't1-2026-12',
    tipo: 'COMPRA',
    establecimiento: 'Tienda',
    montoCentavos: 200000,
    fecha: '2026-12-05',
  };
  const cuota: MensualidadMSI = {
    id: 'c1',
    planId: 'msi1',
    periodoId: 't1-2026-12',
    numeroPago: 1,
    montoCentavos: 50000,
  };
  const pago: PagoTarjeta = {
    id: 'p1',
    tarjetaId: 't1',
    periodoId: 't1-2026-12',
    fecha: '2026-12-28',
    montoCentavos: 100000,
  };
  it('suma compras y MSI y descuenta pagos', () => {
    const [r] = service.calcularResumen([tarjeta], [compra], [cuota], [pago], 2026, 12, '2026-12-29');
    expect(r.saldo).toBe(250000);
    expect(r.pagado).toBe(100000);
    expect(r.pendiente).toBe(150000);
    expect(r.estado).toBe('PARCIAL');
  });
  it('marca liquidado al cubrir el saldo', () => {
    const [r] = service.calcularResumen(
      [tarjeta],
      [compra],
      [cuota],
      [{ ...pago, montoCentavos: 250000 }],
      2026,
      12,
      '2027-01-10',
    );
    expect(r.estado).toBe('LIQUIDADO');
  });
  it('marca vencido con saldo pendiente después del límite', () => {
    const [r] = service.calcularResumen([tarjeta], [compra], [cuota], [], 2026, 12, '2027-01-05');
    expect(r.estado).toBe('VENCIDO');
  });
  it('separa periodos y no arrastra movimientos al siguiente mes', () => {
    const [r] = service.calcularResumen([tarjeta], [compra], [cuota], [], 2027, 1, '2027-01-20');
    expect(r.saldo).toBe(0);
    expect(r.periodo.id).toBe('t1-2027-01');
  });
});
