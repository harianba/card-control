import { describe, expect, it } from 'vitest';
import { calcularSaldoAFavor } from './saldo-a-favor';

describe('Saldo pendiente y saldo a favor', () => {
  it('mantiene saldo pendiente cuando el pago es parcial', () => {
    expect(calcularSaldoAFavor(500000, 200000)).toEqual({
      saldoPendienteCentavos: 300000,
      saldoFavorCentavos: 0,
    });
  });

  it('marca liquidado sin saldo a favor cuando se paga exactamente', () => {
    expect(calcularSaldoAFavor(500000, 500000)).toEqual({
      saldoPendienteCentavos: 0,
      saldoFavorCentavos: 0,
    });
  });

  it('separa un sobrepago sin producir deuda negativa', () => {
    expect(calcularSaldoAFavor(300000, 350000)).toEqual({
      saldoPendienteCentavos: 0,
      saldoFavorCentavos: 50000,
    });
  });

  it('identifica un pago sin cargos como saldo a favor', () => {
    expect(calcularSaldoAFavor(0, 10000)).toEqual({
      saldoPendienteCentavos: 0,
      saldoFavorCentavos: 10000,
    });
  });

  it.each([
    [-1, 0],
    [100, -1],
    [1.5, 0],
    [0, Number.NaN],
    [Number.POSITIVE_INFINITY, 0],
    [Number.MAX_SAFE_INTEGER + 1, 0],
  ])('rechaza importes inválidos: %s, %s', (saldo, pagos) => {
    expect(() => calcularSaldoAFavor(saldo, pagos)).toThrow();
  });

  it('no redondea centavos válidos', () => {
    expect(calcularSaldoAFavor(10001, 10000)).toEqual({
      saldoPendienteCentavos: 1,
      saldoFavorCentavos: 0,
    });
  });
});
