import { describe, expect, it } from 'vitest';

import {
  obtenerProgramacionVigente,
  validarProgramacion,
  validarProgramaciones,
  type ProgramacionSuscripcion,
} from './programacion-suscripcion';

const diciembre: ProgramacionSuscripcion = {
  id: 'netflix-2026-12',
  suscripcionId: 'netflix',
  fechaInicio: '2026-12-01',
  fechaFin: '2026-12-31',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2026-12-10',
};

const enero: ProgramacionSuscripcion = {
  id: 'netflix-2027-01',
  suscripcionId: 'netflix',
  fechaInicio: '2027-01-01',
  montoCentavos: 21900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2027-01-10',
};

describe('Programación histórica de suscripciones', () => {
  it('acepta programaciones válidas', () => {
    expect(() => validarProgramacion(diciembre)).not.toThrow();
    expect(() => validarProgramacion(enero)).not.toThrow();
  });

  it('rechaza importes inválidos', () => {
    expect(() =>
      validarProgramacion({
        ...diciembre,
        montoCentavos: -100,
      }),
    ).toThrow();
  });

  it('rechaza fechas inexistentes', () => {
    expect(() =>
      validarProgramacion({
        ...diciembre,
        proximoCobro: '2027-02-30',
      }),
    ).toThrow();
  });

  it('rechaza fin anterior al inicio', () => {
    expect(() =>
      validarProgramacion({
        ...diciembre,
        fechaFin: '2026-11-30',
      }),
    ).toThrow();
  });

  it('permite programaciones consecutivas', () => {
    expect(() => validarProgramaciones([diciembre, enero])).not.toThrow();
  });

  it('rechaza vigencias superpuestas', () => {
    expect(() =>
      validarProgramaciones([
        diciembre,
        {
          ...enero,
          fechaInicio: '2026-12-20',
        },
      ]),
    ).toThrow();
  });

  it('identifica la programación histórica correcta', () => {
    const programaciones = [diciembre, enero];

    expect(obtenerProgramacionVigente(programaciones, 'netflix', '2026-12-10')?.montoCentavos).toBe(19900);

    expect(obtenerProgramacionVigente(programaciones, 'netflix', '2027-01-10')?.montoCentavos).toBe(21900);
  });

  it('no encuentra programación fuera de vigencia', () => {
    expect(obtenerProgramacionVigente([diciembre, enero], 'netflix', '2026-11-30')).toBeUndefined();
  });
});
