import { describe, expect, it } from 'vitest';

import type { Movimiento } from '../../../core/models';
import type { ConfirmacionCobroPersistida } from '../../suscripciones/domain/confirmacion-cobros';

import { ORIGEN_MOVIMIENTO } from './origen-movimiento';

import { filtrarMovimientos, totalMovimientos, type FiltrosMovimientos } from './filtrar-movimientos';

const movimientos: Movimiento[] = [
  {
    id: 'manual-1',
    tarjetaId: 'likeu',
    periodoId: 'likeu-2027-01',
    tipo: 'COMPRA',
    establecimiento: 'Amazon',
    montoCentavos: 40000,
    fecha: '2026-12-26',
  },
  {
    id: 'suscripcion-1',
    tarjetaId: 'likeu',
    periodoId: 'likeu-2027-01',
    tipo: 'COMPRA',
    establecimiento: 'Netflix',
    montoCentavos: 19900,
    fecha: '2026-12-28',
    suscripcionId: 'netflix',
  },
  {
    id: 'manual-2',
    tarjetaId: 'bbva',
    periodoId: 'bbva-2027-01',
    tipo: 'COMPRA',
    establecimiento: 'Spotify',
    montoCentavos: 12900,
    fecha: '2026-12-27',
  },
];

const confirmaciones: ConfirmacionCobroPersistida[] = [
  {
    id: 'ocurrencia-spotify',
    suscripcionId: 'spotify',
    fechaProgramada: '2026-12-27',
    movimientoId: 'manual-2',
  },
];

const sinFiltros: FiltrosMovimientos = {
  tarjetaId: null,
  periodoId: null,
  origen: null,
};

describe('Filtrado de movimientos', () => {
  it('devuelve todos los movimientos sin filtros', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, sinFiltros);

    expect(resultado).toHaveLength(3);
  });

  it('filtra por tarjeta', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, {
      ...sinFiltros,
      tarjetaId: 'likeu',
    });

    expect(resultado).toHaveLength(2);
  });

  it('filtra por periodo de facturación', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, {
      ...sinFiltros,
      periodoId: 'bbva-2027-01',
    });

    expect(resultado).toHaveLength(1);
    expect(resultado[0].movimiento.id).toBe('manual-2');
  });

  it('identifica compras manuales', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, {
      ...sinFiltros,
      origen: ORIGEN_MOVIMIENTO.MANUAL,
    });

    expect(resultado).toHaveLength(1);
    expect(resultado[0].movimiento.id).toBe('manual-1');
  });

  it('identifica suscripciones vinculadas', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, {
      ...sinFiltros,
      origen: ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA,
    });

    expect(resultado).toHaveLength(1);
    expect(resultado[0].movimiento.id).toBe('manual-2');
  });

  it('ordena cronológicamente de más reciente a más antiguo', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, sinFiltros);

    expect(resultado.map(r => r.movimiento.id)).toEqual(['suscripcion-1', 'manual-2', 'manual-1']);
  });

  it('calcula el total de movimientos filtrados', () => {
    const resultado = filtrarMovimientos(movimientos, confirmaciones, {
      ...sinFiltros,
      tarjetaId: 'likeu',
    });

    expect(totalMovimientos(resultado)).toBe(59900);
  });
});
