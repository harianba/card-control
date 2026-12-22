import Dexie from 'dexie';
import { IDBKeyRange, indexedDB } from 'fake-indexeddb';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { idOcurrencia } from '../../features/suscripciones/domain/confirmacion-cobros';
import { Movimiento } from '../models';

Dexie.dependencies.indexedDB = indexedDB;
Dexie.dependencies.IDBKeyRange = IDBKeyRange;

const { db } = await import('../database');
const { ConfirmacionesCobrosRepository } = await import('./confirmaciones-cobros.repository');

const repository = new ConfirmacionesCobrosRepository(db);

const tarjeta = {
  id: 'tarjeta-test',
  nombre: 'Tarjeta de prueba',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};

const suscripcion = {
  id: 'suscripcion-test',
  tarjetaId: tarjeta.id,
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL' as const,
  proximoCobro: '2027-01-10',
  activa: true,
};

function crearMovimiento(id = 'movimiento-test'): Movimiento {
  return {
    id,
    tarjetaId: tarjeta.id,
    periodoId: 'tarjeta-test-2027-01',
    fecha: '2027-01-10',
    tipo: 'COMPRA',
    establecimiento: suscripcion.nombre,
    montoCentavos: suscripcion.montoCentavos,
    suscripcionId: suscripcion.id,
  };
}

describe('Confirmaciones de cobros en Dexie', () => {
  beforeEach(async () => {
    await db.open();

    await db.transaction('rw', db.confirmacionesCobro, db.movimientos, db.suscripciones, db.tarjetas, async () => {
      await db.confirmacionesCobro.clear();
      await db.movimientos.clear();
      await db.suscripciones.clear();
      await db.tarjetas.clear();
    });

    await db.tarjetas.add(tarjeta);
    await db.suscripciones.add(suscripcion);
  });

  afterAll(async () => {
    db.close();
  });

  it('guarda movimiento y confirmación en una transacción', async () => {
    await repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento());

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);

    const confirmaciones = await repository.obtenerConfirmaciones(suscripcion.id);

    expect(confirmaciones).toHaveLength(1);
    expect(confirmaciones[0].movimientoId).toBe('movimiento-test');
  });

  it('impide confirmar dos veces la misma ocurrencia', async () => {
    await repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento('movimiento-1'));

    await expect(
      repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento('movimiento-2')),
    ).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('revierte el movimiento si falla el registro de confirmación', async () => {
    const movimiento = crearMovimiento();
    const id = idOcurrencia(suscripcion.id, '2027-01-10');

    // Provocamos un conflicto de clave primaria.
    await db.confirmacionesCobro.add({
      id,
      suscripcionId: suscripcion.id,
      fechaProgramada: '2027-01-10',
      movimientoId: 'movimiento-anterior',
    });

    expect(await db.confirmacionesCobro.get(id)).toBeDefined();

    await expect(repository.confirmarCobro(suscripcion.id, '2027-01-10', movimiento)).rejects.toThrow(
      'Este cobro ya fue confirmado.',
    );

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('evita movimientos duplicados ante confirmaciones simultáneas', async () => {
    const resultados = await Promise.allSettled([
      repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento('movimiento-1')),
      repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento('movimiento-2')),
    ]);

    expect(resultados.filter(resultado => resultado.status === 'fulfilled')).toHaveLength(1);

    expect(resultados.filter(resultado => resultado.status === 'rejected')).toHaveLength(1);

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('rechaza confirmaciones de suscripciones inactivas', async () => {
    await db.suscripciones.update(suscripcion.id, {
      activa: false,
    });

    await expect(repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento())).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('rechaza movimientos con importes diferentes', async () => {
    await expect(
      repository.confirmarCobro(suscripcion.id, '2027-01-10', {
        ...crearMovimiento(),
        montoCentavos: 50000,
      }),
    ).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('rechaza confirmaciones para tarjetas inexistentes', async () => {
    await db.tarjetas.delete(tarjeta.id);

    await expect(repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento())).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('revierte el movimiento cuando falla la inserción de la confirmación', async () => {
    const movimiento = crearMovimiento('movimiento-rollback');

    const id = idOcurrencia(suscripcion.id, '2027-01-10');

    await expect(
      db.transaction('rw', db.movimientos, db.confirmacionesCobro, async () => {
        await db.movimientos.add(movimiento);

        await db.confirmacionesCobro.add({
          id,
          suscripcionId: suscripcion.id,
          fechaProgramada: '2027-01-10',
          movimientoId: movimiento.id,
        });

        // Provocamos un conflicto de clave primaria.
        await db.confirmacionesCobro.add({
          id,
          suscripcionId: suscripcion.id,
          fechaProgramada: '2027-01-10',
          movimientoId: movimiento.id,
        });
      }),
    ).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });
});
