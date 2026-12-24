import { describe, expect, it } from 'vitest';
import { ESTADO_SUSCRIPCION } from '../../../core/models';
import type { Suscripcion } from '../../../core/models';
import { resumirProyecciones } from './resumen-proyecciones';

const netflix: Suscripcion = {
  id: 'netflix',
  tarjetaId: 'bbva',
  nombre: 'Netflix',
  montoCentavos: 19900,
  frecuencia: 'MENSUAL',
  proximoCobro: '2026-12-28',
  activa: true,
  estado: ESTADO_SUSCRIPCION.ACTIVA,
};

describe('Resumen de proyecciones', () => {
  it('calcula dos meses calendario', () => {
    const resultado = resumirProyecciones([netflix], '2026-12-21', 2);

    expect(resultado[0].cantidadCobros).toBe(2);
    expect(resultado[0].totalCentavos).toBe(39800);
  });

  it('calcula seis meses calendario', () => {
    const resultado = resumirProyecciones([netflix], '2026-12-21', 6);

    expect(resultado[0].cantidadCobros).toBe(6);
    expect(resultado[0].totalCentavos).toBe(119400);
  });

  it('excluye suscripciones suspendidas', () => {
    const resultado = resumirProyecciones(
      [
        {
          ...netflix,
          estado: ESTADO_SUSCRIPCION.SUSPENDIDA,
          activa: false,
        },
      ],
      '2026-12-21',
      6,
    );

    expect(resultado).toHaveLength(0);
  });
});
