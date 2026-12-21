import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import Dexie from 'dexie';

Dexie.dependencies.indexedDB = indexedDB;
Dexie.dependencies.IDBKeyRange = IDBKeyRange;

const { db } = await import('../database');
const { TarjetasRepository } = await import('./tarjetas.repository');
const repository = new TarjetasRepository();
const tarjeta = {
  id: 't-saldo',
  nombre: 'BBVA',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};
const saldo = {
  id: 't-saldo:t-saldo-2027-01',
  tarjetaId: 't-saldo',
  periodoId: 't-saldo-2027-01',
  fechaRegistro: '2027-01-15',
  montoCentavos: 350000,
};

describe('Saldos iniciales en Dexie', () => {
  beforeEach(async () => {
    await db.open();
    await db.saldosIniciales.clear();
    await db.tarjetas.clear();
    await db.tarjetas.add(tarjeta);
  });
  afterAll(() => db.close());

  it('guarda y recupera un saldo inicial', async () => {
    await repository.guardarSaldoInicial(saldo);
    expect(await repository.obtenerSaldosIniciales(tarjeta.id)).toEqual([saldo]);
  });
  it('impide duplicados para la misma tarjeta y periodo', async () => {
    await repository.guardarSaldoInicial(saldo);
    await expect(repository.guardarSaldoInicial({ ...saldo, id: 'otro' })).rejects.toThrow();
    expect(await db.saldosIniciales.count()).toBe(1);
  });
  it('rechaza importes negativos', async () => {
    await expect(repository.guardarSaldoInicial({ ...saldo, montoCentavos: -100 })).rejects.toThrow();
  });
  it('rechaza tarjetas inexistentes', async () => {
    await expect(
      repository.guardarSaldoInicial({
        ...saldo,
        id: 'otra:otra-2027-01',
        tarjetaId: 'otra',
        periodoId: 'otra-2027-01',
      }),
    ).rejects.toThrow();
  });
});
