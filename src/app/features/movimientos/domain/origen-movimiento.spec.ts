import { describe, expect, it } from 'vitest';

import type { Movimiento } from '../../../core/models';
import type { ConfirmacionCobroPersistida } from '../../suscripciones/domain/confirmacion-cobros';

import { ORIGEN_MOVIMIENTO, obtenerOrigenMovimiento } from './origen-movimiento';

const movimiento: Movimiento = {
  id: 'movimiento-1',
  tarjetaId: 'tarjeta-1',
  periodoId: 'tarjeta-1-2027-01',
  tipo: 'COMPRA',
  establecimiento: 'Amazon',
  montoCentavos: 40000,
  fecha: '2026-12-26',
};

describe('Origen de movimientos', () => {
  it('identifica compras manuales', () => {
    expect(obtenerOrigenMovimiento(movimiento, [])).toBe(ORIGEN_MOVIMIENTO.MANUAL);
  });

  it('identifica suscripciones confirmadas', () => {
    expect(
      obtenerOrigenMovimiento(
        {
          ...movimiento,
          suscripcionId: 'suscripcion-1',
        },
        [],
      ),
    ).toBe(ORIGEN_MOVIMIENTO.SUSCRIPCION);
  });

  it('identifica compras manuales vinculadas', () => {
    const confirmaciones: ConfirmacionCobroPersistida[] = [
      {
        id: 'ocurrencia-1',
        suscripcionId: 'suscripcion-1',
        fechaProgramada: '2026-12-26',
        movimientoId: movimiento.id,
      },
    ];

    expect(obtenerOrigenMovimiento(movimiento, confirmaciones)).toBe(ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA);
  });

  it('no clasifica como vinculada una compra diferente', () => {
    const confirmaciones: ConfirmacionCobroPersistida[] = [
      {
        id: 'ocurrencia-1',
        suscripcionId: 'suscripcion-1',
        fechaProgramada: '2026-12-26',
        movimientoId: 'otro-movimiento',
      },
    ];

    expect(obtenerOrigenMovimiento(movimiento, confirmaciones)).toBe(ORIGEN_MOVIMIENTO.MANUAL);
  });
});
