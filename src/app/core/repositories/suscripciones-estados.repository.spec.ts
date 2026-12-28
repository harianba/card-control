import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../database';
import { ESTADO_SUSCRIPCION } from '../models';
import type { Suscripcion } from '../models';
import { fechaLocalHoy, SuscripcionesRepository } from './suscripciones.repository';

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

    await db.transaction(
      'rw',
      db.tarjetas,
      db.suscripciones,
      db.programacionesSuscripcion,
      db.vigenciasEstadoSuscripcion,
      async () => {
        await db.vigenciasEstadoSuscripcion.clear();
        await db.programacionesSuscripcion.clear();
        await db.suscripciones.clear();
        await db.tarjetas.clear();
      },
    );

    await db.suscripciones.add(suscripcion);

    await db.vigenciasEstadoSuscripcion.add({
      id: `${suscripcion.id}:estado-inicial`,
      suscripcionId: suscripcion.id,
      estado: ESTADO_SUSCRIPCION.PENDIENTE,
      fechaInicio: '2026-12-01',
    });

    await db.tarjetas.add({
      id: 'tarjeta-estados-1',
      nombre: 'Tarjeta de prueba',
      banco: 'BBVA',
      color: '#2563eb',
      diaCorte: 15,
      diasParaPago: 20,
      activa: true,
    });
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

  it('conserva la vigencia anterior al activar', async () => {
    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA);

    const vigencias = await db.vigenciasEstadoSuscripcion
      .where('suscripcionId')
      .equals(suscripcion.id)
      .sortBy('fechaInicio');

    expect(vigencias).toHaveLength(2);

    expect(vigencias[0].estado).toBe(ESTADO_SUSCRIPCION.PENDIENTE);
    expect(vigencias[0].fechaFin).toBeDefined();

    expect(vigencias[1].estado).toBe(ESTADO_SUSCRIPCION.ACTIVA);
    expect(vigencias[1].fechaFin).toBeUndefined();
  });

  it('conserva un único estado efectivo por día', async () => {
    await db.vigenciasEstadoSuscripcion.clear();

    await db.vigenciasEstadoSuscripcion.add({
      id: 'vigencia-hoy',
      suscripcionId: suscripcion.id,
      estado: ESTADO_SUSCRIPCION.PENDIENTE,
      fechaInicio: fechaLocalHoy(),
    });

    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA);

    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.SUSPENDIDA);

    const vigencias = await db.vigenciasEstadoSuscripcion.where('suscripcionId').equals(suscripcion.id).toArray();

    expect(vigencias).toHaveLength(1);
    expect(vigencias[0].estado).toBe(ESTADO_SUSCRIPCION.SUSPENDIDA);
  });

  it('crea programación y vigencia al registrar una suscripción', async () => {
    const nueva: Suscripcion = {
      id: 'suscripcion-nueva',
      tarjetaId: 'tarjeta-estados-1',
      nombre: 'Netflix',
      montoCentavos: 19900,
      frecuencia: 'MENSUAL',
      proximoCobro: fechaLocalHoy(),
      estado: ESTADO_SUSCRIPCION.PENDIENTE,
      activa: false,
    };

    await repository.guardarSuscripcion(nueva);

    const programaciones = await db.programacionesSuscripcion.where('suscripcionId').equals(nueva.id).toArray();

    const vigencias = await db.vigenciasEstadoSuscripcion.where('suscripcionId').equals(nueva.id).toArray();

    expect(programaciones).toHaveLength(1);
    expect(vigencias).toHaveLength(1);

    expect(programaciones[0].proximoCobro).toBe(nueva.proximoCobro);
    expect(vigencias[0].estado).toBe(ESTADO_SUSCRIPCION.PENDIENTE);
  });

  it('permite activar una suscripción recién registrada', async () => {
    const nueva: Suscripcion = {
      id: 'suscripcion-activar',
      tarjetaId: 'tarjeta-estados-1',
      nombre: 'Netflix',
      montoCentavos: 19900,
      frecuencia: 'MENSUAL',
      proximoCobro: fechaLocalHoy(),
      estado: ESTADO_SUSCRIPCION.PENDIENTE,
      activa: false,
    };

    await repository.guardarSuscripcion(nueva);

    await repository.cambiarEstado(nueva.id, ESTADO_SUSCRIPCION.ACTIVA);

    const actual = await db.suscripciones.get(nueva.id);

    expect(actual?.estado).toBe(ESTADO_SUSCRIPCION.ACTIVA);
    expect(actual?.activa).toBe(true);
  });
});
