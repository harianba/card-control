import { describe, expect, it } from 'vitest';
import { FRECUENCIA_MENSUAL } from '../models';
import type { Suscripcion } from '../models';
import { validarSuscripcion } from './suscripciones.repository';

const base: Suscripcion = {
  id: 'sub1',
  tarjetaId: 't1',
  nombre: 'Servicio',
  montoCentavos: 19900,
  frecuencia: FRECUENCIA_MENSUAL.MENSUAL,
  proximoCobro: '2027-01-31',
  activa: true,
};

describe('Validacion de suscripciones', () => {
  it('acepta frecuencia mensual y anual', () => {
    expect(() => validarSuscripcion(base)).not.toThrow();
    expect(() => validarSuscripcion({ ...base, frecuencia: FRECUENCIA_MENSUAL.ANUAL })).not.toThrow();
  });
  it('rechaza importes invalidos y fecha inexistente', () => {
    expect(() => validarSuscripcion({ ...base, montoCentavos: 0 })).toThrow();
    expect(() => validarSuscripcion({ ...base, montoCentavos: 12.5 })).toThrow();
    expect(() => validarSuscripcion({ ...base, proximoCobro: '2027-02-30' })).toThrow();
  });
  it('rechaza identificadores y nombres vacios', () => {
    expect(() => validarSuscripcion({ ...base, id: '' })).toThrow();
    expect(() => validarSuscripcion({ ...base, nombre: ' ' })).toThrow();
  });
});
