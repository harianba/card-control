/** A statement's remaining balance and excess payment, in integer cents. */
export interface ResultadoSaldoPeriodo {
  saldoPendienteCentavos: number;
  saldoFavorCentavos: number;
}

/**
 * Splits the signed difference between statement charges and applied payments.
 * It does not carry credit to another statement or change any stored payment.
 */
export function calcularSaldoAFavor(
  saldoPeriodoCentavos: number,
  pagosAplicadosCentavos: number,
): ResultadoSaldoPeriodo {
  if (
    !Number.isSafeInteger(saldoPeriodoCentavos) ||
    !Number.isSafeInteger(pagosAplicadosCentavos) ||
    saldoPeriodoCentavos < 0 ||
    pagosAplicadosCentavos < 0
  ) {
    throw new Error('Saldo y pagos deben ser centavos enteros no negativos.');
  }

  // Avoid integer precision loss when subtracting very large safe integers.
  const diferencia = saldoPeriodoCentavos - pagosAplicadosCentavos;
  if (!Number.isSafeInteger(diferencia)) {
    throw new Error('Diferencia fuera del rango monetario permitido.');
  }

  return {
    saldoPendienteCentavos: Math.max(diferencia, 0),
    saldoFavorCentavos: Math.max(-diferencia, 0),
  };
}
