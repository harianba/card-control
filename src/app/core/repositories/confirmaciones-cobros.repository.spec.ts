import { TestBed } from '@angular/core/testing';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { idOcurrencia } from '../../features/suscripciones/domain/confirmacion-cobros';
import { db } from '../database';
import { TARJETAS_DATABASE } from '../database.token';
import { FRECUENCIA_MENSUAL, Movimiento } from '../models';

const { ConfirmacionesCobrosRepository } = await import('./confirmaciones-cobros.repository');
let repository: InstanceType<typeof ConfirmacionesCobrosRepository>;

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
    TestBed.configureTestingModule({
      providers: [
        ConfirmacionesCobrosRepository,
        {
          provide: TARJETAS_DATABASE,
          useValue: db,
        },
      ],
    });

    repository = TestBed.inject(ConfirmacionesCobrosRepository);

    await db.open();

    await db.transaction(
      'rw',
      [
        db.suscripciones,
        db.tarjetas,
        db.movimientos,
        db.confirmacionesCobro,
        db.programacionesSuscripcion,
        db.vigenciasEstadoSuscripcion,
      ],
      async () => {
        await db.confirmacionesCobro.clear();
        await db.movimientos.clear();
        await db.suscripciones.clear();
        await db.tarjetas.clear();
        await db.programacionesSuscripcion.clear();
        await db.vigenciasEstadoSuscripcion.clear();
      },
    );

    await db.tarjetas.add(tarjeta);
    await db.suscripciones.add(suscripcion);
    await db.programacionesSuscripcion.add({
      id: `${suscripcion.id}:inicial`,
      suscripcionId: suscripcion.id,
      fechaInicio: suscripcion.proximoCobro,
      montoCentavos: suscripcion.montoCentavos,
      frecuencia: suscripcion.frecuencia,
      proximoCobro: suscripcion.proximoCobro,
    });

    await db.vigenciasEstadoSuscripcion.add({
      id: `${suscripcion.id}:estado-inicial`,
      suscripcionId: suscripcion.id,
      estado: 'ACTIVA',
      fechaInicio: suscripcion.proximoCobro,
    });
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

  it('rechaza cobros de fechas en que la suscripción estaba suspendida', async () => {
    await db.vigenciasEstadoSuscripcion.update(`${suscripcion.id}:estado-inicial`, {
      estado: 'SUSPENDIDA',
    });

    await expect(repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento())).rejects.toThrow(
      'La suscripción no estaba activa en esa fecha.',
    );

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

  it('rechaza ocurrencias anteriores a la programación histórica', async () => {
    await expect(
      repository.confirmarCobro(suscripcion.id, '2026-12-10', {
        ...crearMovimiento(),
        fecha: '2026-12-10',
      }),
    ).rejects.toThrow('No existe programación para esta ocurrencia.');

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('rechaza un movimiento asociado a otra suscripción', async () => {
    await expect(
      repository.confirmarCobro(suscripcion.id, '2027-01-10', {
        ...crearMovimiento(),
        suscripcionId: 'otra-suscripcion',
      }),
    ).rejects.toThrow('El movimiento no corresponde a la ocurrencia.');

    expect(await db.movimientos.count()).toBe(0);
  });

  it('rechaza movimientos con fecha diferente a la ocurrencia', async () => {
    await expect(
      repository.confirmarCobro(suscripcion.id, '2027-01-10', {
        ...crearMovimiento(),
        fecha: '2027-01-11',
      }),
    ).rejects.toThrow('El movimiento no corresponde a la ocurrencia.');

    expect(await db.movimientos.count()).toBe(0);
  });

  it('rechaza confirmaciones con tarjeta inactiva', async () => {
    await db.tarjetas.update(tarjeta.id, {
      activa: false,
    });

    await expect(repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento())).rejects.toThrow(
      'La tarjeta no existe o está inactiva.',
    );

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('acepta una ocurrencia anual programada', async () => {
    await db.suscripciones.update(suscripcion.id, {
      frecuencia: FRECUENCIA_MENSUAL.ANUAL,
    });

    await db.programacionesSuscripcion.update(`${suscripcion.id}:inicial`, {
      frecuencia: FRECUENCIA_MENSUAL.ANUAL,
    });

    await repository.confirmarCobro(suscripcion.id, '2028-01-10', {
      ...crearMovimiento(),
      fecha: '2028-01-10',
    });

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('vincula una compra existente sin duplicar movimientos', async () => {
    const movimiento = crearMovimiento('compra-manual');

    await db.movimientos.add({
      ...movimiento,
      suscripcionId: undefined,
    });

    await repository.vincularMovimientoExistente(suscripcion.id, '2027-01-10', movimiento.id);

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);

    const confirmaciones = await repository.obtenerConfirmaciones(suscripcion.id);

    expect(confirmaciones).toHaveLength(1);
    expect(confirmaciones[0].movimientoId).toBe(movimiento.id);
  });

  it('encuentra compras manuales coincidentes', async () => {
    await db.movimientos.add({
      ...crearMovimiento('compra-manual'),
      suscripcionId: undefined,
    });

    const coincidencias = await repository.buscarMovimientosCoincidentes(tarjeta.id, '2027-01-10', 19900, 'Netflix');

    expect(coincidencias).toHaveLength(1);
    expect(coincidencias[0].id).toBe('compra-manual');
  });

  it('excluye compras que ya están vinculadas', async () => {
    await db.movimientos.add({
      ...crearMovimiento('compra-vinculada'),
      suscripcionId: undefined,
    });

    await repository.vincularMovimientoExistente(suscripcion.id, '2027-01-10', 'compra-vinculada');

    const coincidencias = await repository.buscarMovimientosCoincidentes(tarjeta.id, '2027-01-10', 19900, 'Netflix');

    expect(coincidencias).toHaveLength(0);
  });

  it('no devuelve movimientos de otras tarjetas', async () => {
    await db.movimientos.add({
      ...crearMovimiento('otra-compra'),
      tarjetaId: 'otra-tarjeta',
      suscripcionId: undefined,
    });

    const coincidencias = await repository.buscarMovimientosCoincidentes(tarjeta.id, '2027-01-10', 19900, 'Netflix');

    expect(coincidencias).toHaveLength(0);
  });

  it('ignora movimientos con importe diferente', async () => {
    await db.movimientos.add({
      ...crearMovimiento('compra-diferente'),
      montoCentavos: 25000,
      suscripcionId: undefined,
    });

    const coincidencias = await repository.buscarMovimientosCoincidentes(tarjeta.id, '2027-01-10', 19900, 'Netflix');

    expect(coincidencias).toHaveLength(0);
  });

  it('confirma un cobro histórico con su importe original', async () => {
    await db.suscripciones.update(suscripcion.id, {
      montoCentavos: 21900,
      proximoCobro: '2027-02-10',
    });

    await db.programacionesSuscripcion.update(`${suscripcion.id}:inicial`, {
      fechaFin: '2027-02-09',
    });

    await db.programacionesSuscripcion.add({
      id: `${suscripcion.id}:segunda`,
      suscripcionId: suscripcion.id,
      fechaInicio: '2027-02-10',
      montoCentavos: 21900,
      frecuencia: 'MENSUAL',
      proximoCobro: '2027-02-10',
    });

    await repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento('movimiento-historico'));

    const movimiento = await db.movimientos.get('movimiento-historico');

    expect(movimiento?.montoCentavos).toBe(19900);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('permite confirmar un pendiente anterior a la cancelación', async () => {
    await db.suscripciones.update(suscripcion.id, {
      estado: 'CANCELADA',
      activa: false,
    });

    await db.vigenciasEstadoSuscripcion.update(`${suscripcion.id}:estado-inicial`, {
      fechaFin: '2027-01-15',
    });

    await db.vigenciasEstadoSuscripcion.add({
      id: 'vigencia-cancelada',
      suscripcionId: suscripcion.id,
      estado: 'CANCELADA',
      fechaInicio: '2027-01-16',
    });

    await repository.confirmarCobro(suscripcion.id, '2027-01-10', crearMovimiento());

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });
});
