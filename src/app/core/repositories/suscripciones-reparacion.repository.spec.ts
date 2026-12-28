import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../database';
import { ESTADO_SUSCRIPCION } from '../models';
import type { Suscripcion } from '../models';

import { SuscripcionesRepository } from './suscripciones.repository';
import { ProgramacionSuscripcion } from '../../features/suscripciones/domain/programacion-suscripcion';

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

async function obtenerProgramaciones(): Promise<ProgramacionSuscripcion[]> {
  return db.programacionesSuscripcion.where('suscripcionId').equals(suscripcion.id).sortBy('fechaInicio');
}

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

  it('permite corregir el importe inicial sin historial financiero', async () => {
    await repository.repararHistorialSuscripcion(suscripcion.id);
    await repository.actualizarSuscripcion({
      ...suscripcion,
      montoCentavos: 21900,
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0].montoCentavos).toBe(21900);
  });

  it('permite corregir la fecha inicial sin historial financiero', async () => {
    await repository.repararHistorialSuscripcion(suscripcion.id);
    await repository.actualizarSuscripcion({
      ...suscripcion,
      proximoCobro: '2027-01-15',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0].fechaInicio).toBe('2027-01-15');
    expect(programaciones[0].proximoCobro).toBe('2027-01-15');
  });

  it('no sobrescribe una programación inicial con cobros confirmados', async () => {
    await db.confirmacionesCobro.add({
      id: JSON.stringify([suscripcion.id, '2027-01-10']),
      suscripcionId: suscripcion.id,
      fechaProgramada: '2027-01-10',
      movimientoId: 'movimiento-confirmado',
    });
    await repository.repararHistorialSuscripcion(suscripcion.id);

    await expect(
      repository.actualizarSuscripcion({
        ...suscripcion,
        montoCentavos: 21900,
      }),
    ).rejects.toThrow();

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0].montoCentavos).toBe(19900);
  });
});
