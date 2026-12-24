import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../database';
import { ESTADO_SUSCRIPCION } from '../models';
import type { Suscripcion } from '../models';
import { SuscripcionesRepository } from './suscripciones.repository';

const repository = new SuscripcionesRepository();

const suscripcion: Suscripcion = {
  id: 'suscripcion-estados',
  tarjetaId: 'tarjeta-estados',
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
  activa: false,
  estado: ESTADO_SUSCRIPCION.PENDIENTE,
};

describe('Estados de suscripciones en Dexie', () => {
  beforeEach(async () => {
    await db.open();

    await db.suscripciones.clear();

    await db.suscripciones.add(suscripcion);
  });

  afterAll(() => {
    db.close();
  });

  it('activa una suscripción pendiente', async () => {
    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual?.estado).toBe(ESTADO_SUSCRIPCION.ACTIVA);
    expect(actual?.activa).toBe(true);
  });

  it('suspende una suscripción activa', async () => {
    await db.suscripciones.update(suscripcion.id, {
      estado: ESTADO_SUSCRIPCION.ACTIVA,
      activa: true,
    });

    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.SUSPENDIDA);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual?.estado).toBe(ESTADO_SUSCRIPCION.SUSPENDIDA);
    expect(actual?.activa).toBe(false);
  });

  it('reactiva una suscripción suspendida', async () => {
    await db.suscripciones.update(suscripcion.id, {
      estado: ESTADO_SUSCRIPCION.SUSPENDIDA,
      activa: false,
    });

    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA);

    expect((await db.suscripciones.get(suscripcion.id))?.estado).toBe(ESTADO_SUSCRIPCION.ACTIVA);
  });

  it('cancela una suscripción sin eliminarla', async () => {
    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.CANCELADA);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual).toBeDefined();
    expect(actual?.estado).toBe(ESTADO_SUSCRIPCION.CANCELADA);
    expect(actual?.activa).toBe(false);
  });

  it('impide reactivar una suscripción cancelada', async () => {
    await db.suscripciones.update(suscripcion.id, {
      estado: ESTADO_SUSCRIPCION.CANCELADA,
      activa: false,
    });

    await expect(repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA)).rejects.toThrow();

    expect((await db.suscripciones.get(suscripcion.id))?.estado).toBe(ESTADO_SUSCRIPCION.CANCELADA);
  });
});
