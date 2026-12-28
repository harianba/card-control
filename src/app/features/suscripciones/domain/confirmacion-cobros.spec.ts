import { describe, expect, it } from 'vitest';
import { evaluarConfirmacion, idOcurrencia } from './confirmacion-cobros';
import type { CobroProyectado } from './proyeccion-suscripciones';

const cobro: CobroProyectado = {
  suscripcionId: 'netflix',
  tarjetaId: 't1',
  fecha: '2027-01-15',
  montoCentavos: 24900,
};

describe('Identidad de cobros programados', () => {
  it('es estable y distinta por fecha y suscripcion', () => {
    expect(idOcurrencia('s1', '2027-01-15')).toBe(idOcurrencia('s1', '2027-01-15'));
    expect(idOcurrencia('s1', '2027-01-15')).not.toBe(idOcurrencia('s1', '2027-02-15'));
    expect(idOcurrencia('s1', '2027-01-15')).not.toBe(idOcurrencia('s2', '2027-01-15'));
  });
  it('bloquea una ocurrencia confirmada sin bloquear otros meses', () => {
    const id = idOcurrencia(cobro.suscripcionId, cobro.fecha);
    const confirmaciones = [{ ocurrenciaId: id, movimientoId: 'm1' }];
    expect(evaluarConfirmacion(cobro, confirmaciones)).toEqual({
      ocurrenciaId: id,
      disponible: false,
      movimientoId: 'm1',
    });
    expect(evaluarConfirmacion({ ...cobro, fecha: '2027-02-15' }, confirmaciones).disponible).toBe(true);
  });
  it('no depende del importe de la suscripcion', () => {
    expect(evaluarConfirmacion(cobro, []).ocurrenciaId).toBe(
      evaluarConfirmacion({ ...cobro, montoCentavos: 29900 }, []).ocurrenciaId,
    );
  });
  it('rechaza fechas inexistentes', () => {
    expect(() => idOcurrencia('s1', '2027-02-30')).toThrow();
  });
});
