import { describe, expect, it } from 'vitest';
import { calcularAjusteSaldoInicial, calcularPendienteInicial } from './saldo-inicial.calculos';

describe('Conciliacion de saldo inicial', () => {
  it('no duplica compras ni MSI ya registrados', () => {
    expect(
      calcularAjusteSaldoInicial({
        saldoEstadoCuentaCentavos: 500000,
        comprasRegistradasCentavos: 100000,
        cuotasMsiRegistradasCentavos: 50000,
        otrosCargosRegistradosCentavos: 0,
      }),
    ).toBe(350000);
  });
  it('permite un saldo bancario completamente representado', () => {
    expect(
      calcularAjusteSaldoInicial({
        saldoEstadoCuentaCentavos: 100000,
        comprasRegistradasCentavos: 100000,
        cuotasMsiRegistradasCentavos: 0,
        otrosCargosRegistradosCentavos: 0,
      }),
    ).toBe(0);
  });
  it('rechaza importes inconsistentes', () => {
    expect(() =>
      calcularAjusteSaldoInicial({
        saldoEstadoCuentaCentavos: 10000,
        comprasRegistradasCentavos: 20000,
        cuotasMsiRegistradasCentavos: 0,
        otrosCargosRegistradosCentavos: 0,
      }),
    ).toThrow();
  });
  it('mantiene un pago parcial separado del ajuste original', () => {
    expect(calcularPendienteInicial(350000, 120000)).toBe(230000);
  });
  it('rechaza centavos fraccionarios', () => {
    expect(() => calcularPendienteInicial(100.5, 0)).toThrow();
  });
});
