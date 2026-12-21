import { calcularAjusteSaldoInicial } from './saldo-inicial.calculos';

/** What the amount supplied by the bank actually represents. */
export type TipoSaldoBancario = 'ESTADO_CUENTA_ORIGINAL' | 'SALDO_RESTANTE';

export interface DatosConciliacion {
  tipoSaldo: TipoSaldoBancario;
  saldoBancoCentavos: number;
  comprasRegistradasCentavos: number;
  cuotasMsiRegistradasCentavos: number;
  otrosCargosRegistradosCentavos: number;
  pagosAplicadosCentavos: number;
}

export interface ResultadoConciliacion {
  saldoOriginalCentavos: number;
  ajusteInicialCentavos: number;
  pendienteCentavos: number;
}

/**
 * Payments are applied to the statement exactly once.
 * If the bank amount is already net of payments, reconstruct the original
 * statement amount before computing the missing opening adjustment.
 */
export function conciliarSaldoConPagos(datos: DatosConciliacion): ResultadoConciliacion {
  const valores = [
    datos.saldoBancoCentavos,
    datos.comprasRegistradasCentavos,
    datos.cuotasMsiRegistradasCentavos,
    datos.otrosCargosRegistradosCentavos,
    datos.pagosAplicadosCentavos,
  ];
  if (valores.some(v => !Number.isSafeInteger(v) || v < 0)) {
    throw new Error('Los importes deben ser centavos enteros no negativos.');
  }
  const saldoOriginalCentavos =
    datos.tipoSaldo === 'SALDO_RESTANTE'
      ? datos.saldoBancoCentavos + datos.pagosAplicadosCentavos
      : datos.saldoBancoCentavos;
  if (!Number.isSafeInteger(saldoOriginalCentavos)) throw new Error('Importe fuera de rango.');
  const pendienteCentavos = saldoOriginalCentavos - datos.pagosAplicadosCentavos;
  if (pendienteCentavos < 0) {
    throw new Error('Los pagos superan el saldo original. Revisar saldo a favor.');
  }
  const ajusteInicialCentavos = calcularAjusteSaldoInicial({
    saldoEstadoCuentaCentavos: saldoOriginalCentavos,
    comprasRegistradasCentavos: datos.comprasRegistradasCentavos,
    cuotasMsiRegistradasCentavos: datos.cuotasMsiRegistradasCentavos,
    otrosCargosRegistradosCentavos: datos.otrosCargosRegistradosCentavos,
  });
  return { saldoOriginalCentavos, ajusteInicialCentavos, pendienteCentavos };
}
