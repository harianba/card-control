import { beforeEach, afterAll, describe, expect, it } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import Dexie from 'dexie';

Dexie.dependencies.indexedDB = indexedDB;
Dexie.dependencies.IDBKeyRange = IDBKeyRange;

const { db } = await import('../database');
const { TarjetasRepository } = await import('./tarjetas.repository');

describe('TarjetasRepository con fake-indexeddb', () => {
  const repository = new TarjetasRepository();

  beforeEach(async () => {
    db.close();

    await db.open();

    await db.transaction('rw', db.tarjetas, db.movimientos, db.planesMsi, db.mensualidades, db.pagos, async () => {
      await db.tarjetas.clear();
      await db.movimientos.clear();
      await db.planesMsi.clear();
      await db.mensualidades.clear();
      await db.pagos.clear();
    });
  });

  afterAll(() => {
    db.close();
  });
  it('persiste tarjeta y la recupera', async () => {
    await repository.guardarTarjeta({
      id: 't1',
      nombre: 'Nu',
      banco: 'Nu',
      color: '#a855f7',
      diaCorte: 2,
      diasParaPago: 20,
      activa: true,
    });
    const { tarjetas } = await repository.cargarTodo();
    expect(tarjetas).toHaveLength(1);
    expect(tarjetas[0].nombre).toBe('Nu');
  });
  it('guarda plan y cuotas de manera atómica', async () => {
    const plan = {
      id: 'plan1',
      tarjetaId: 't1',
      establecimiento: 'Amazon',
      montoCentavos: 100000,
      numeroMeses: 3,
      fechaCompra: '2026-12-18',
      primerPeriodoId: 't1-2027-01',
    };
    const cuotas = [33333, 33333, 33334].map((montoCentavos, i) => ({
      id: `c${i}`,
      planId: 'plan1',
      periodoId: `t1-2027-0${i + 1}`,
      numeroPago: i + 1,
      montoCentavos,
    }));
    await repository.guardarPlan(plan, cuotas);
    const { planes, mensualidades } = await repository.cargarTodo();
    expect(planes).toHaveLength(1);
    expect(mensualidades.reduce((s, cuota) => s + cuota.montoCentavos, 0)).toBe(100000);
  });
  it('revierte transacción si las cuotas tienen IDs duplicados', async () => {
    const plan = {
      id: 'plan-error',
      tarjetaId: 't1',
      establecimiento: 'Amazon',
      montoCentavos: 100,
      numeroMeses: 2,
      fechaCompra: '2026-12-18',
      primerPeriodoId: 't1-2027-01',
    };
    const cuota = { id: 'repetida', planId: 'plan-error', periodoId: 't1-2027-01', numeroPago: 1, montoCentavos: 50 };
    await expect(repository.guardarPlan(plan, [cuota, { ...cuota, numeroPago: 2 }])).rejects.toThrow();
    expect(await db.planesMsi.get('plan-error')).toBeUndefined();
  });
});
