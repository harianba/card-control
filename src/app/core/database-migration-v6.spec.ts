import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { TarjetasDatabase } from './database';

describe('Migración Dexie v6', () => {
  const nombre = 'card-control-migration-v6-test';

  afterEach(async () => {
    await Dexie.delete(nombre);
  });

  it('migra suscripciones anteriores sin perder información', async () => {
    const anterior = new Dexie(nombre);

    anterior.version(5).stores({
      tarjetas: 'id, nombre',
      periodos: 'id, tarjetaId, [anio+mes]',
      movimientos: 'id, tarjetaId, periodoId, fecha',
      planesMsi: 'id, tarjetaId',
      mensualidades: 'id, planId, periodoId',
      suscripciones: 'id, tarjetaId',
      pagos: 'id, tarjetaId, periodoId, fecha',
      vencimientos: 'id, tarjetaId',
      configuracionesCorte: 'id, tarjetaId, [tarjetaId+desdePeriodo]',
      saldosIniciales: 'id, tarjetaId, periodoId, [tarjetaId+periodoId]',
      confirmacionesCobro: 'id, suscripcionId, movimientoId',
    });

    await anterior.open();

    await anterior.table('suscripciones').bulkAdd([
      {
        id: 's-activa',
        tarjetaId: 't1',
        nombre: 'Netflix',
        montoCentavos: 19900,
        frecuencia: 'MENSUAL',
        proximoCobro: '2027-01-10',
        activa: true,
      },
      {
        id: 's-inactiva',
        tarjetaId: 't1',
        nombre: 'Amazon',
        montoCentavos: 25000,
        frecuencia: 'MENSUAL',
        proximoCobro: '2027-01-15',
        activa: false,
      },
    ]);

    anterior.close();

    const actual = new TarjetasDatabase(nombre);

    await actual.open();

    const activa = await actual.suscripciones.get('s-activa');
    const inactiva = await actual.suscripciones.get('s-inactiva');

    expect(activa?.estado).toBe('ACTIVA');
    expect(inactiva?.estado).toBe('SUSPENDIDA');

    expect(activa?.nombre).toBe('Netflix');
    expect(inactiva?.montoCentavos).toBe(25000);

    expect(await actual.suscripciones.count()).toBe(2);

    actual.close();
  });
});
