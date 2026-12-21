import { describe, expect, it } from 'vitest';
import { calcularSaldoAFavor } from './saldo-a-favor';

describe('Regresion financiera de saldos a favor', () => {
  it.each([
    [0, 0, 0, 0],
    [500000, 200000, 300000, 0],
    [500000, 500000, 0, 0],
    [300000, 350000, 0, 50000],
    [0, 10000, 0, 10000],
    [1, 0, 1, 0],
    [0, 1, 0, 1],
  ])('saldo %i y pagos %i: pendiente %i, favor %i', (saldo, pagos, pendiente, favor) => {
    const resultado = calcularSaldoAFavor(saldo, pagos);
    expect(resultado.saldoPendienteCentavos).toBe(pendiente);
    expect(resultado.saldoFavorCentavos).toBe(favor);
    expect(resultado.saldoPendienteCentavos * resultado.saldoFavorCentavos).toBe(0);
    expect(resultado.saldoPendienteCentavos - resultado.saldoFavorCentavos).toBe(saldo - pagos);
  });

  it.each([
    [-1, 0],
    [0, -1],
    [1.5, 0],
    [0, 1.5],
    [Number.NaN, 0],
    [0, Number.POSITIVE_INFINITY],
    [Number.MAX_SAFE_INTEGER + 1, 0],
  ])('rechaza importes invalidos: %s y %s', (saldo, pagos) => {
    expect(() => calcularSaldoAFavor(saldo, pagos)).toThrow();
  });

  it('no muta los datos de entrada ni asigna creditos a otros periodos', () => {
    const saldoEnero = calcularSaldoAFavor(300000, 350000);
    const saldoFebrero = calcularSaldoAFavor(120000, 0);
    expect(saldoEnero.saldoFavorCentavos).toBe(50000);
    expect(saldoFebrero.saldoPendienteCentavos).toBe(120000);
    expect(saldoFebrero.saldoFavorCentavos).toBe(0);
  });
});
