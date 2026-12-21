import type { DesgloseSaldoInicial } from './saldo-inicial.model';

/** Computes the unrepresented portion of an imported statement in integer cents.
 * Example: bank statement 5000, tracked purchases 1000, tracked MSI 500 => opening adjustment 3500.
 */
export function calcularAjusteSaldoInicial(desglose: DesgloseSaldoInicial): number {
  const valores = Object.values(desglose);
  if (valores.some(valor => !Number.isSafeInteger(valor) || valor < 0)) {
    throw new Error('Los importes deben ser centavos enteros no negativos.');
  }
  const registrado =
    desglose.comprasRegistradasCentavos +
    desglose.cuotasMsiRegistradasCentavos +
    desglose.otrosCargosRegistradosCentavos;
  if (!Number.isSafeInteger(registrado)) throw new Error('Importe fuera de rango.');
  const ajuste = desglose.saldoEstadoCuentaCentavos - registrado;
  if (ajuste < 0) {
    throw new Error('Los cargos registrados superan el saldo bancario; revisa la conciliacion.');
  }
  return ajuste;
}

export function calcularPendienteInicial(ajusteCentavos: number, pagosAplicadosCentavos: number): number {
  if (![ajusteCentavos, pagosAplicadosCentavos].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new Error('Importes invalidos.');
  }
  return ajusteCentavos - pagosAplicadosCentavos;
}
