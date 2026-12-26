import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../database';
import type { Suscripcion } from '../models';
import { ESTADO_SUSCRIPCION } from '../models';

import type { ProgramacionSuscripcion } from '../../features/suscripciones/domain/programacion-suscripcion';

import { SuscripcionesRepository } from './suscripciones.repository';

const repository = new SuscripcionesRepository();

const tarjeta = {
  id: 'tarjeta-programaciones',
  nombre: 'BBVA',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};

const suscripcion: Suscripcion = {
  id: 'suscripcion-programaciones',
  tarjetaId: tarjeta.id,
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
  activa: true,
  estado: ESTADO_SUSCRIPCION.ACTIVA,
};

const programacionInicial: ProgramacionSuscripcion = {
  id: `${suscripcion.id}:inicial`,
  suscripcionId: suscripcion.id,
  fechaInicio: '2027-01-10',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
};

async function obtenerProgramaciones(): Promise<ProgramacionSuscripcion[]> {
  return db.programacionesSuscripcion.where('suscripcionId').equals(suscripcion.id).sortBy('fechaInicio');
}

async function prepararHistorialFinanciero(): Promise<void> {
  await db.confirmacionesCobro.add({
    id: JSON.stringify([suscripcion.id, suscripcion.proximoCobro]),
    suscripcionId: suscripcion.id,
    fechaProgramada: suscripcion.proximoCobro,
    movimientoId: 'movimiento-historico',
  });
}

describe('Versionado de programaciones de suscripciones', () => {
  beforeEach(async () => {
    await db.open();

    await db.transaction(
      'rw',
      db.tarjetas,
      db.suscripciones,
      db.programacionesSuscripcion,
      db.confirmacionesCobro,
      async () => {
        await db.programacionesSuscripcion.clear();
        await db.suscripciones.clear();
        await db.tarjetas.clear();
        await db.confirmacionesCobro.clear();
      },
    );

    await db.tarjetas.add(tarjeta);
    await db.suscripciones.add(suscripcion);
    await db.programacionesSuscripcion.add(programacionInicial);
  });

  afterAll(() => {
    db.close();
  });

  it('no crea una nueva programación cuando solamente cambia el nombre', async () => {
    await repository.actualizarSuscripcion({
      ...suscripcion,
      nombre: 'Netflix Premium',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0]).toEqual(programacionInicial);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual?.nombre).toBe('Netflix Premium');
    expect(actual?.montoCentavos).toBe(19900);
  });

  it('crea una nueva programación cuando cambia el importe', async () => {
    await prepararHistorialFinanciero();
    await repository.actualizarSuscripcion({
      ...suscripcion,
      montoCentavos: 21900,
      proximoCobro: '2027-02-10',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(2);

    const anterior = programaciones[0];
    const vigente = programaciones[1];

    expect(anterior.montoCentavos).toBe(19900);
    expect(anterior.fechaFin).toBe('2027-02-09');

    expect(vigente.montoCentavos).toBe(21900);
    expect(vigente.proximoCobro).toBe('2027-02-10');
    expect(vigente.fechaFin).toBeUndefined();
  });

  it('crea una nueva programación cuando cambia la frecuencia', async () => {
    await prepararHistorialFinanciero();
    await repository.actualizarSuscripcion({
      ...suscripcion,
      frecuencia: 'ANUAL',
      proximoCobro: '2027-02-10',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(2);

    expect(programaciones[0].frecuencia).toBe('MENSUAL');
    expect(programaciones[1].frecuencia).toBe('ANUAL');
  });

  it('crea una nueva programación cuando cambia el próximo cobro', async () => {
    await prepararHistorialFinanciero();
    await repository.actualizarSuscripcion({
      ...suscripcion,
      proximoCobro: '2027-02-15',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(2);

    expect(programaciones[0].fechaFin).toBe('2027-02-14');
    expect(programaciones[1].fechaInicio).toBe('2027-02-15');
    expect(programaciones[1].proximoCobro).toBe('2027-02-15');
  });

  it('conserva el importe histórico después de varias modificaciones', async () => {
    await prepararHistorialFinanciero();
    await repository.actualizarSuscripcion({
      ...suscripcion,
      montoCentavos: 21900,
      proximoCobro: '2027-02-10',
    });

    const segundaVersion = await db.suscripciones.get(suscripcion.id);

    expect(segundaVersion).toBeDefined();

    await repository.actualizarSuscripcion({
      ...segundaVersion!,
      montoCentavos: 23900,
      proximoCobro: '2027-03-10',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(3);

    expect(programaciones.map(p => p.montoCentavos)).toEqual([19900, 21900, 23900]);

    expect(programaciones[0].fechaFin).toBe('2027-02-09');
    expect(programaciones[1].fechaFin).toBe('2027-03-09');
    expect(programaciones[2].fechaFin).toBeUndefined();
  });

  it('mantiene las programaciones sin superposiciones', async () => {
    await prepararHistorialFinanciero();
    await repository.actualizarSuscripcion({
      ...suscripcion,
      proximoCobro: '2027-02-10',
    });

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(2);

    expect(programaciones[0].fechaFin).toBe('2027-02-09');
    expect(programaciones[1].fechaInicio).toBe('2027-02-10');

    expect(programaciones[0].fechaFin! < programaciones[1].fechaInicio).toBe(true);
  });

  it('rechaza una fecha que retrocede la vigencia', async () => {
    await prepararHistorialFinanciero();
    await expect(
      repository.actualizarSuscripcion({
        ...suscripcion,
        proximoCobro: '2026-12-10',
      }),
    ).rejects.toThrow('La nueva programación debe comenzar después de la anterior.');

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0]).toEqual(programacionInicial);
  });

  it('revierte todos los cambios cuando falla la actualización', async () => {
    // La programación tiene historial financiero,
    // por lo que no puede corregirse directamente.
    await prepararHistorialFinanciero();

    await expect(
      repository.actualizarSuscripcion({
        ...suscripcion,
        montoCentavos: 21900,
        proximoCobro: '2026-12-10',
      }),
    ).rejects.toThrow('La nueva programación debe comenzar después de la anterior.');

    const programaciones = await obtenerProgramaciones();

    expect(programaciones).toHaveLength(1);
    expect(programaciones[0]).toEqual(programacionInicial);

    const actual = await db.suscripciones.get(suscripcion.id);

    expect(actual?.montoCentavos).toBe(19900);
    expect(actual?.proximoCobro).toBe('2027-01-10');

    // La confirmación histórica tampoco debe modificarse.
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });
});
