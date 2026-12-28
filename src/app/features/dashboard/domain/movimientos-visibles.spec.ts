import { describe, expect, it } from 'vitest';

import type { MensualidadMSI, Movimiento, TarjetaCredito } from '../../../core/models';

import { crearPeriodo } from '../../../core/calculos';

import type { TarjetaResumen } from '../components/resumen.models';

import { obtenerMensualidadesVisibles, obtenerMovimientosVisibles } from './movimientos-visibles';

const tarjeta: TarjetaCredito = {
  id: 'tarjeta-test',
  nombre: 'LikeU',
  banco: 'Santander',
  color: '#ef4444',
  diaCorte: 12,
  diasParaPago: 20,
  activa: true,
};

const periodo = crearPeriodo(tarjeta.id, 2027, 1, tarjeta.diaCorte, tarjeta.diasParaPago);

const resumen: TarjetaResumen = {
  tarjeta,
  periodo,
  saldo: 60000,
  pagado: 0,
  pendiente: 60000,
  saldoFavorCentavos: 0,
  estado: 'PENDIENTE',
};

const compra: Movimiento = {
  id: 'compra-1',
  tarjetaId: tarjeta.id,
  periodoId: periodo.id,
  tipo: 'COMPRA',
  establecimiento: 'Amazon',
  montoCentavos: 40000,
  fecha: '2026-12-26',
};

describe('Movimientos visibles del dashboard', () => {
  it('incluye únicamente movimientos del periodo seleccionado', () => {
    const movimientos: Movimiento[] = [
      compra,
      {
        ...compra,
        id: 'compra-otro-periodo',
        periodoId: 'tarjeta-test-2027-02',
      },
    ];

    const resultado = obtenerMovimientosVisibles([resumen], movimientos);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].movimiento.id).toBe(compra.id);
  });

  it('no duplica compras vinculadas', () => {
    const resultado = obtenerMovimientosVisibles([resumen], [compra]);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].movimiento.id).toBe(compra.id);
  });

  it('incluye mensualidades MSI una vez', () => {
    const mensualidad: MensualidadMSI = {
      id: 'msi-1',
      planId: 'plan-1',
      periodoId: periodo.id,
      numeroPago: 1,
      montoCentavos: 20000,
    };

    const resultado = obtenerMensualidadesVisibles([resumen], [mensualidad]);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].mensualidad.id).toBe('msi-1');
  });
});
