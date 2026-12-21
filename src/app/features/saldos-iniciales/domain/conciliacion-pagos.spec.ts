import { describe, expect, it } from 'vitest';
import { conciliarSaldoConPagos, type DatosConciliacion } from './conciliacion-pagos';

const base: DatosConciliacion = {
  tipoSaldo: 'ESTADO_CUENTA_ORIGINAL',
  saldoBancoCentavos: 500000,
  comprasRegistradasCentavos: 100000,
  cuotasMsiRegistradasCentavos: 50000,
  otrosCargosRegistradosCentavos: 0,
  pagosAplicadosCentavos: 200000,
};

describe('Conciliación con pagos anteriores', () => {
  it('saldo original 5000, pago 2000: apertura 3500 y pendiente 3000', () => {
    expect(conciliarSaldoConPagos(base)).toEqual({
      saldoOriginalCentavos: 500000,
      ajusteInicialCentavos: 350000,
      pendienteCentavos: 300000,
    });
  });
  it('saldo restante 3000 con pago previo 2000 reconstruye saldo original 5000', () => {
    expect(
      conciliarSaldoConPagos({
        ...base,
        tipoSaldo: 'SALDO_RESTANTE',
        saldoBancoCentavos: 300000,
      }),
    ).toEqual({
      saldoOriginalCentavos: 500000,
      ajusteInicialCentavos: 350000,
      pendienteCentavos: 300000,
    });
  });
  it('rechaza sobrepago en estado de cuenta original', () => {
    expect(() =>
      conciliarSaldoConPagos({
        ...base,
        saldoBancoCentavos: 100000,
        pagosAplicadosCentavos: 120000,
      }),
    ).toThrow('saldo a favor');
  });
  it('rechaza cargos ya registrados superiores al saldo original', () => {
    expect(() =>
      conciliarSaldoConPagos({
        ...base,
        comprasRegistradasCentavos: 600000,
      }),
    ).toThrow();
  });
  it('rechaza importes fraccionarios en centavos', () => {
    expect(() => conciliarSaldoConPagos({ ...base, pagosAplicadosCentavos: 1.5 })).toThrow();
  });
  it('no duplica pagos cuando no hay pagos previos', () => {
    expect(conciliarSaldoConPagos({ ...base, pagosAplicadosCentavos: 0 }).pendienteCentavos).toBe(500000);
  });
});
