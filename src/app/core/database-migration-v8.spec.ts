import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';

import { TarjetasDatabase } from './database';

describe('Migración Dexie v8', () => {
  const nombre = 'card-control-migration-v8-test';

  afterEach(async () => {
    await Dexie.delete(nombre);
  });

  it('crea vigencias iniciales sin alterar suscripciones', async () => {
    const anterior = new Dexie(nombre);

    anterior.version(7).stores({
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
      programacionesSuscripcion: 'id, suscripcionId, fechaInicio, [suscripcionId+fechaInicio]',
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

    const vigencias = await actual.vigenciasEstadoSuscripcion.toArray();

    expect(vigencias).toHaveLength(1);

    expect(vigencias[0]).toMatchObject({
      id: 'netflix:estado-inicial',
      suscripcionId: 'netflix',
      estado: 'ACTIVA',
    });

    const suscripcion = await actual.suscripciones.get('netflix');

    expect(suscripcion?.estado).toBe('ACTIVA');
    expect(suscripcion?.montoCentavos).toBe(19900);

    actual.close();
  });
});
