import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../database';
import { ESTADO_SUSCRIPCION } from '../models';
import type { Suscripcion } from '../models';

import { SuscripcionesRepository } from './suscripciones.repository';

const repository = new SuscripcionesRepository();

const tarjeta = {
  id: 'tarjeta-reparacion',
  nombre: 'Tarjeta de prueba',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};

const suscripcion: Suscripcion = {
  id: 'suscripcion-reparacion',
  tarjetaId: tarjeta.id,
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
  estado: ESTADO_SUSCRIPCION.PENDIENTE,
  activa: false,
};

describe('Reparación de historial de suscripciones', () => {
  beforeEach(async () => {
    await db.open();

    await db.transaction(
      'rw',
      [db.tarjetas, db.suscripciones, db.programacionesSuscripcion, db.vigenciasEstadoSuscripcion],
      async () => {
        await db.vigenciasEstadoSuscripcion.clear();
        await db.programacionesSuscripcion.clear();
        await db.suscripciones.clear();
        await db.tarjetas.clear();
      },
    );

    await db.tarjetas.add(tarjeta);

    // Simulamos un registro anterior que no tiene historial.
    await db.suscripciones.add(suscripcion);
  });

  afterAll(() => {
    db.close();
  });

  it('crea los registros faltantes', async () => {
    const resultado = await repository.repararHistorialSuscripcion(suscripcion.id);

    expect(resultado).toEqual({
      programacionCreada: true,
      vigenciaCreada: true,
    });

    expect(await db.programacionesSuscripcion.where('suscripcionId').equals(suscripcion.id).count()).toBe(1);

    expect(await db.vigenciasEstadoSuscripcion.where('suscripcionId').equals(suscripcion.id).count()).toBe(1);
  });

  it('no duplica registros al ejecutarse nuevamente', async () => {
    await repository.repararHistorialSuscripcion(suscripcion.id);

    const resultado = await repository.repararHistorialSuscripcion(suscripcion.id);

    expect(resultado).toEqual({
      programacionCreada: false,
      vigenciaCreada: false,
    });

    expect(await db.programacionesSuscripcion.count()).toBe(1);
    expect(await db.vigenciasEstadoSuscripcion.count()).toBe(1);
  });

  it('conserva los datos de la suscripción', async () => {
    await repository.repararHistorialSuscripcion(suscripcion.id);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual).toEqual(suscripcion);
  });

  it('rechaza suscripciones inexistentes', async () => {
    await expect(repository.repararHistorialSuscripcion('inexistente')).rejects.toThrow('La suscripción no existe.');
  });

  it('permite activar una suscripción reparada', async () => {
    await repository.repararHistorialSuscripcion(suscripcion.id);

    await repository.cambiarEstado(suscripcion.id, ESTADO_SUSCRIPCION.ACTIVA);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual?.estado).toBe(ESTADO_SUSCRIPCION.ACTIVA);
    expect(actual?.activa).toBe(true);
  });
});
