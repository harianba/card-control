import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';

import { TarjetasDatabase } from './database';

describe('Migración Dexie v7', () => {
  const nombre = 'card-control-migration-v7-test';

  afterEach(async () => {
    await Dexie.delete(nombre);
  });

  it('crea programaciones iniciales sin modificar suscripciones', async () => {
    const anterior = new Dexie(nombre);

    anterior.version(6).stores({
      tarjetas: 'id, nombre',
      periodos: 'id, tarjetaId, [anio+mes]',
      movimientos: 'id, tarjetaId, periodoId, fecha',
      planesMsi: 'id, tarjetaId',
      mensualidades: 'id, planId, periodoId',
      suscripciones: 'id, tarjetaId, estado',
      pagos: 'id, tarjetaId, periodoId, fecha',
      vencimientos: 'id, tarjetaId',
      configuracionesCorte: 'id, tarjetaId, [tarjetaId+desdePeriodo]',
      saldosIniciales: 'id, tarjetaId, periodoId, [tarjetaId+periodoId]',
      confirmacionesCobro: 'id, suscripcionId, movimientoId',
    });

    await anterior.open();

    await anterior.table('suscripciones').add({
      id: 'netflix',
      tarjetaId: 'bbva',
      nombre: 'Netflix',
      montoCentavos: 19900,
      frecuencia: 'MENSUAL',
      proximoCobro: '2027-01-10',
      activa: true,
      estado: 'ACTIVA',
    });

    anterior.close();

    const actual = new TarjetasDatabase(nombre);

    await actual.open();

    const programaciones = await actual.programacionesSuscripcion.toArray();

    expect(programaciones).toHaveLength(1);

    expect(programaciones[0]).toMatchObject({
      id: 'netflix:inicial',
      suscripcionId: 'netflix',
      fechaInicio: '2027-01-10',
      montoCentavos: 19900,
      frecuencia: 'MENSUAL',
      proximoCobro: '2027-01-10',
    });

    const suscripcion = await actual.suscripciones.get('netflix');

    expect(suscripcion?.montoCentavos).toBe(19900);
    expect(suscripcion?.estado).toBe('ACTIVA');

    actual.close();
  });
});
