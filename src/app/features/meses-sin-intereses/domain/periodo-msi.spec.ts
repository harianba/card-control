import { describe, expect, it } from 'vitest';
import { clavePeriodo } from './periodo-msi';

describe('Periodo MSI', () => {
  it('extrae correctamente el periodo de una tarjeta', () => {
    expect(clavePeriodo('likeu-2027-01', 'likeu')).toBe('2027-01');
  });

  it('admite identificadores de tarjeta UUID', () => {
    const tarjetaId = '550e8400-e29b-41d4-a716-446655440000';

    expect(clavePeriodo(`${tarjetaId}-2027-01`, tarjetaId)).toBe('2027-01');
  });

  it('acepta diciembre', () => {
    expect(clavePeriodo('likeu-2026-12', 'likeu')).toBe('2026-12');
  });

  it('rechaza periodos de otra tarjeta', () => {
    expect(() => clavePeriodo('bbva-2027-01', 'likeu')).toThrow('El periodo no pertenece a la tarjeta.');
  });

  it('rechaza meses inferiores a enero', () => {
    expect(() => clavePeriodo('likeu-2027-00', 'likeu')).toThrow('Identificador de periodo inválido.');
  });

  it('rechaza meses superiores a diciembre', () => {
    expect(() => clavePeriodo('likeu-2027-13', 'likeu')).toThrow('Identificador de periodo inválido.');
  });

  it('rechaza periodos sin mes', () => {
    expect(() => clavePeriodo('likeu-2027', 'likeu')).toThrow('Identificador de periodo inválido.');
  });

  it('rechaza fechas completas como identificadores de periodo', () => {
    expect(() => clavePeriodo('likeu-2027-01-15', 'likeu')).toThrow('Identificador de periodo inválido.');
  });

  it('rechaza identificadores de tarjeta vacíos', () => {
    expect(() => clavePeriodo('-2027-01', '')).toThrow('El periodo no pertenece a la tarjeta.');
  });

  it('rechaza periodos con formato incorrecto', () => {
    expect(() => clavePeriodo('likeu-2027-1', 'likeu')).toThrow('Identificador de periodo inválido.');
  });
});
