import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { db } from '../../../core/database';
import { TARJETAS_DATABASE } from '../../../core/database.token';
import { ConfirmacionesCobrosRepository } from '../../../core/repositories/confirmaciones-cobros.repository';
import { SuscripcionesRepository } from '../../../core/repositories/suscripciones.repository';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';

import { ConfirmarCobroService } from './confirmar-cobro.service';
import type { CobroProyectado } from '../domain/proyeccion-suscripciones';
import { idOcurrencia } from '../domain/confirmacion-cobros';

describe('ConfirmarCobroService', () => {
  let service: ConfirmarCobroService;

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

  function crearCobro(fecha = '2027-01-10'): CobroProyectado {
    return {
      suscripcionId: suscripcion.id,
      tarjetaId: tarjeta.id,
      fecha,
      montoCentavos: suscripcion.montoCentavos,
    };
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        ConfirmarCobroService,
        ConfirmacionesCobrosRepository,
        SuscripcionesRepository,
        TarjetasRepository,
        {
          provide: TARJETAS_DATABASE,
          useValue: db,
        },
      ],
    });

    service = TestBed.inject(ConfirmarCobroService);

    await db.open();

    await db.transaction(
      'rw',
      [
        db.confirmacionesCobro,
        db.movimientos,
        db.suscripciones,
        db.tarjetas,
        db.configuracionesCorte,
        db.programacionesSuscripcion,
        db.vigenciasEstadoSuscripcion,
      ],
      async () => {
        await db.confirmacionesCobro.clear();
        await db.movimientos.clear();
        await db.suscripciones.clear();
        await db.tarjetas.clear();
        await db.configuracionesCorte.clear();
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

  it('confirma un cobro antes del corte en el periodo actual', async () => {
    const resultado = await service.confirmar(crearCobro());

    expect(resultado.periodoId).toBe('tarjeta-test-2027-01');
    expect(resultado.anio).toBe(2027);
    expect(resultado.mes).toBe(1);

    const movimientos = await db.movimientos.toArray();

    expect(movimientos).toHaveLength(1);
    expect(movimientos[0]).toMatchObject({
      tarjetaId: tarjeta.id,
      periodoId: resultado.periodoId,
      tipo: 'COMPRA',
      establecimiento: 'Netflix',
      montoCentavos: 19900,
      fecha: '2027-01-10',
      suscripcionId: suscripcion.id,
    });

    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('asigna un cobro posterior al corte al periodo siguiente', async () => {
    await db.suscripciones.update(suscripcion.id, {
      proximoCobro: '2027-01-20',
    });
    await db.programacionesSuscripcion.update(`${suscripcion.id}:inicial`, {
      fechaInicio: '2027-01-20',
      proximoCobro: '2027-01-20',
    });

    await db.vigenciasEstadoSuscripcion.update(`${suscripcion.id}:estado-inicial`, {
      fechaInicio: '2027-01-20',
    });

    const resultado = await service.confirmar(crearCobro('2027-01-20'));

    expect(resultado.periodoId).toBe('tarjeta-test-2027-02');

    const movimiento = await db.movimientos.toCollection().first();

    expect(movimiento?.periodoId).toBe('tarjeta-test-2027-02');
  });

  it('respeta un cambio programado de fecha de corte', async () => {
    await db.configuracionesCorte.add({
      id: 'tarjeta-test-2027-02',
      tarjetaId: tarjeta.id,
      desdePeriodo: '2027-02',
      diaCorte: 20,
    });

    await db.suscripciones.update(suscripcion.id, {
      proximoCobro: '2027-02-18',
    });

    await db.programacionesSuscripcion.update(`${suscripcion.id}:inicial`, {
      fechaInicio: '2027-02-18',
      proximoCobro: '2027-02-18',
    });

    await db.vigenciasEstadoSuscripcion.update(`${suscripcion.id}:estado-inicial`, {
      fechaInicio: '2027-02-18',
    });

    const resultado = await service.confirmar(crearCobro('2027-02-18'));

    expect(resultado.periodoId).toBe('tarjeta-test-2027-02');

    const movimiento = await db.movimientos.toCollection().first();

    expect(movimiento?.periodoId).toBe(resultado.periodoId);
  });

  it('rechaza suscripciones inactivas', async () => {
    await db.suscripciones.update(suscripcion.id, {
      activa: false,
    });

    await expect(service.confirmar(crearCobro())).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('rechaza tarjetas inactivas', async () => {
    await db.tarjetas.update(tarjeta.id, {
      activa: false,
    });

    await expect(service.confirmar(crearCobro())).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('rechaza importes proyectados desactualizados', async () => {
    await expect(
      service.confirmar({
        ...crearCobro(),
        montoCentavos: 25000,
      }),
    ).rejects.toThrow();

    expect(await db.movimientos.count()).toBe(0);
    expect(await db.confirmacionesCobro.count()).toBe(0);
  });

  it('impide confirmar dos veces la misma ocurrencia', async () => {
    await service.confirmar(crearCobro());

    await expect(service.confirmar(crearCobro())).rejects.toThrow('Este cobro ya fue confirmado.');

    expect(await db.movimientos.count()).toBe(1);
    expect(await db.confirmacionesCobro.count()).toBe(1);
  });

  it('confirma un cobro histórico conservando su importe original', async () => {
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

    const resultado = await service.confirmarHistorico({
      ocurrenciaId: idOcurrencia(suscripcion.id, '2027-01-10'),
      suscripcionId: suscripcion.id,
      fechaProgramada: '2027-01-10',
      montoCentavos: 19900,
      programacionId: `${suscripcion.id}:inicial`,
    });

    const movimiento = await db.movimientos.get(resultado.movimientoId);

    expect(movimiento?.montoCentavos).toBe(19900);
    expect(resultado.periodoId).toBe('tarjeta-test-2027-01');
  });
});
