import { describe, expect, it } from 'vitest';
import { FRECUENCIA_MENSUAL } from '../../../core/models';
import type { Suscripcion } from '../../../core/models';
import { proyectarSuscripcion } from './proyeccion-suscripciones';

const base: Suscripcion = {
  id: 's1',
  tarjetaId: 't1',
  nombre: 'Servicio',
  montoCentavos: 19900,
  frecuencia: FRECUENCIA_MENSUAL.MENSUAL,
  proximoCobro: '2027-01-31',
  activa: true,
};

describe('Proyeccion con el modelo existente', () => {
  it('respeta el dia ancla al pasar por febrero', () => {
    expect(proyectarSuscripcion(base, 3).map(c => c.fecha)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
  });
  it('soporta cobros anuales y anos bisiestos', () => {
    const anual = { ...base, frecuencia: FRECUENCIA_MENSUAL.ANUAL, proximoCobro: '2028-02-29' };
    expect(proyectarSuscripcion(anual, 3).map(c => c.fecha)).toEqual(['2028-02-29', '2029-02-28', '2030-02-28']);
  });
  it('no proyecta una suscripcion inactiva', () => {
    expect(proyectarSuscripcion({ ...base, activa: false }, 4)).toEqual([]);
  });
  it('rechaza fechas e importes invalidos', () => {
    expect(() => proyectarSuscripcion({ ...base, proximoCobro: '2027-02-30' }, 1)).toThrow();
    expect(() => proyectarSuscripcion({ ...base, montoCentavos: 0 }, 1)).toThrow();
    expect(() => proyectarSuscripcion(base, 121)).toThrow();
  });
});
