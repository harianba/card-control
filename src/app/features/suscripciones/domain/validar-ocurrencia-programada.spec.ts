import { describe, expect, it } from 'vitest';

import type { ProgramacionSuscripcion } from './programacion-suscripcion';
import { validarOcurrenciaProgramada } from './validar-ocurrencia-programada';

const programacion: ProgramacionSuscripcion = {
  id: 'netflix-inicial',
  suscripcionId: 'netflix',
  fechaInicio: '2026-12-01',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2026-12-10',
};

describe('Validación de ocurrencias históricas', () => {
  it('acepta una ocurrencia mensual válida', () => {
    expect(() => validarOcurrenciaProgramada(programacion, '2027-01-10')).not.toThrow();
  });

  it('rechaza fechas fuera de la programación', () => {
    expect(() => validarOcurrenciaProgramada(programacion, '2027-01-17')).toThrow();
  });

  it('rechaza ocurrencias anteriores a la vigencia', () => {
    expect(() => validarOcurrenciaProgramada(programacion, '2026-11-10')).toThrow();
  });

  it('rechaza ocurrencias posteriores al fin de vigencia', () => {
    expect(() =>
      validarOcurrenciaProgramada(
        {
          ...programacion,
          fechaFin: '2026-12-31',
        },
        '2027-01-10',
      ),
    ).toThrow();
  });

  it('respeta meses con menos días', () => {
    const mensual31: ProgramacionSuscripcion = {
      ...programacion,
      proximoCobro: '2027-01-31',
      fechaInicio: '2027-01-01',
    };

    expect(() => validarOcurrenciaProgramada(mensual31, '2027-02-28')).not.toThrow();

    expect(() => validarOcurrenciaProgramada(mensual31, '2027-03-31')).not.toThrow();
  });

  it('valida frecuencias anuales', () => {
    const anual: ProgramacionSuscripcion = {
      ...programacion,
      frecuencia: 'ANUAL',
    };

    expect(() => validarOcurrenciaProgramada(anual, '2027-12-10')).not.toThrow();

    expect(() => validarOcurrenciaProgramada(anual, '2027-01-10')).toThrow();
  });
});
