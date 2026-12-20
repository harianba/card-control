import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import Dexie from 'dexie';

Dexie.dependencies.indexedDB = indexedDB;
Dexie.dependencies.IDBKeyRange = IDBKeyRange;

const { db } = await import('../database');
const { TarjetasRepository } = await import('./tarjetas.repository');

const repository = new TarjetasRepository();
const tarjeta = {
  id: 'corte-test',
  nombre: 'Tarjeta prueba',
  banco: 'Banco prueba',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};
const periodo = 'corte-test-2099-02';

describe('Cortes con vigencia en Dexie', () => {
  beforeEach(async () => {
    await db.open();
    await db.transaction(
      'rw',
      [db.tarjetas, db.configuracionesCorte, db.movimientos, db.mensualidades, db.planesMsi, db.pagos, db.vencimientos],
      async () => {
        await db.configuracionesCorte.clear();
        await db.movimientos.clear();
        await db.mensualidades.clear();
        await db.planesMsi.clear();
        await db.pagos.clear();
        await db.vencimientos.clear();
        await db.tarjetas.clear();
        await db.tarjetas.add(tarjeta);
      },
    );
  });
  afterAll(() => db.close());

  it('guarda un corte futuro y conserva el día base de la tarjeta', async () => {
    await repository.programarCorte(tarjeta.id, '2099-02', 20);
    expect(await repository.obtenerConfiguracionesCorte(tarjeta.id)).toEqual([
      { id: periodo, tarjetaId: tarjeta.id, desdePeriodo: '2099-02', diaCorte: 20 },
    ]);
    expect((await db.tarjetas.get(tarjeta.id))?.diaCorte).toBe(15);
  });

  it('rechaza un cambio cuando hay compras en el periodo afectado', async () => {
    await db.movimientos.add({
      id: 'compra',
      tarjetaId: tarjeta.id,
      periodoId: periodo,
      tipo: 'COMPRA',
      establecimiento: 'Tienda',
      montoCentavos: 10000,
      fecha: '2099-01-20',
    });
    await expect(repository.programarCorte(tarjeta.id, '2099-02', 20)).rejects.toThrow();
    expect(await repository.obtenerConfiguracionesCorte(tarjeta.id)).toEqual([]);
  });

  it('rechaza un cambio cuando hay cuotas MSI futuras', async () => {
    await db.planesMsi.add({
      id: 'plan',
      tarjetaId: tarjeta.id,
      establecimiento: 'Tienda',
      montoCentavos: 120000,
      numeroMeses: 12,
      fechaCompra: '2099-01-10',
      primerPeriodoId: 'corte-test-2099-01',
    });
    await db.mensualidades.add({
      id: 'cuota',
      planId: 'plan',
      periodoId: periodo,
      numeroPago: 2,
      montoCentavos: 10000,
    });
    await expect(repository.programarCorte(tarjeta.id, '2099-02', 20)).rejects.toThrow();
    expect(await db.configuracionesCorte.count()).toBe(0);
  });

  it('rechaza un cambio cuando hay pagos o vencimientos', async () => {
    await db.pagos.add({
      id: 'pago',
      tarjetaId: tarjeta.id,
      periodoId: periodo,
      fecha: '2099-03-01',
      montoCentavos: 5000,
    });
    await expect(repository.programarCorte(tarjeta.id, '2099-02', 20)).rejects.toThrow();
    await db.pagos.clear();
    await db.vencimientos.add({
      id: periodo,
      tarjetaId: tarjeta.id,
      fechaLimitePago: '2099-03-10',
    });
    await expect(repository.programarCorte(tarjeta.id, '2099-02', 20)).rejects.toThrow();
  });

  it('rechaza una tarjeta inexistente sin crear configuración', async () => {
    await expect(repository.programarCorte('inexistente', '2099-02', 20)).rejects.toThrow();
    expect(await db.configuracionesCorte.count()).toBe(0);
  });
});
