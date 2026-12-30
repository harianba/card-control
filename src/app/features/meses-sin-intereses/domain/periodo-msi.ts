/**
 * Obtiene la clave YYYY-MM de un periodo de facturación MSI.
 *
 * Valida que el periodo pertenezca a la tarjeta indicada.
 *
 * Ejemplo:
 * clavePeriodo('likeu-2027-01', 'likeu') === '2027-01'
 */
export function clavePeriodo(periodoId: string, tarjetaId: string): string {
  const prefijo = `${tarjetaId}-`;

  if (!tarjetaId || !periodoId.startsWith(prefijo)) {
    throw new Error('El periodo no pertenece a la tarjeta.');
  }

  const periodo = periodoId.slice(prefijo.length);

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo)) {
    throw new Error('Identificador de periodo inválido.');
  }

  return periodo;
}
