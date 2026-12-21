/** A reconciled opening statement balance, not an additional purchase. */
export interface SaldoInicial {
  id: string;
  tarjetaId: string;
  periodoId: string;
  fechaRegistro: string; // YYYY-MM-DD
  montoCentavos: number;
  nota?: string;
}

/** Amounts already represented by the opening statement must not be duplicated. */
export interface DesgloseSaldoInicial {
  saldoEstadoCuentaCentavos: number;
  comprasRegistradasCentavos: number;
  cuotasMsiRegistradasCentavos: number;
  otrosCargosRegistradosCentavos: number;
}
