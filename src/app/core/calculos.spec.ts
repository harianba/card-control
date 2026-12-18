import { describe, it, expect } from 'vitest';
import { crearPeriodo, periodoDeFecha, distribuirMSI, calcularSaldoPeriodo, determinarEstadoPago } from './calculos';
describe('motor financiero', () => {
  it('asigna compra posterior al corte al mes siguiente', () => {
    expect(periodoDeFecha('t', '2026-12-20', 15, 20).id).toBe('t-2027-01');
  });
  it('cruza año y calcula vencimiento', () => {
    const p = crearPeriodo('t', 2026, 12, 15, 20);
    expect(p.fechaInicio).toBe('2026-11-16');
    expect(p.fechaLimitePago).toBe('2027-01-04');
  });
  it('redondea última cuota sin perder centavos', () => {
    expect(distribuirMSI(100000, 3)).toEqual([33333, 33333, 33334]);
  });
  it('suma compras y cuotas sin duplicar plan original', () => {
    expect(
      calcularSaldoPeriodo(
        'p',
        [
          {
            id: 'm',
            tarjetaId: 't',
            periodoId: 'p',
            tipo: 'COMPRA',
            establecimiento: 'X',
            montoCentavos: 15000,
            fecha: '2026-12-01',
          },
        ],
        [{ id: 'c', planId: 'x', periodoId: 'p', numeroPago: 1, montoCentavos: 10000 }],
      ),
    ).toBe(25000);
  });
  it('detecta vencimiento', () => {
    expect(determinarEstadoPago(10000, 2000, '2026-12-10', '2026-12-11')).toBe('VENCIDO');
  });
});
