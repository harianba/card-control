import { describe, expect, it } from 'vitest';
import { fechaCobroMensual, proyectarCobros } from './suscripcion.calculos';
import type { Suscripcion } from './suscripcion.model';

const base: Suscripcion = {
  id: 'sub1',
  tarjetaId: 't1',
  nombre: 'Servicio mensual',
  montoCentavos: 19900,
  diaCobro: 31,
  fechaInicio: '2027-01-01',
  activa: true,
};

describe('Proyeccion de suscripciones', () => {
  it('ajusta el dia 31 a febrero y respeta anos bisiestos', () => {
    expect(fechaCobroMensual(base, 2027, 2)).toBe('2027-02-28');
    expect(fechaCobroMensual(base, 2028, 2)).toBe('2028-02-29');
  });
  it('proyecta sin crear movimientos ni duplicar cargos', () => {
    expect(proyectarCobros(base, 2027, 1, 3)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
  });
  it('respeta inicio, fin y desactivacion', () => {
    expect(proyectarCobros({ ...base, fechaFin: '2027-02-28' }, 2027, 1, 4)).toEqual(['2027-01-31', '2027-02-28']);
    expect(fechaCobroMensual({ ...base, activa: false }, 2027, 1)).toBeNull();
    expect(fechaCobroMensual({ ...base, fechaInicio: '2027-03-01' }, 2027, 2)).toBeNull();
  });
  it('rechaza importes y dias invalidos', () => {
    expect(() => fechaCobroMensual({ ...base, diaCobro: 32 }, 2027, 1)).toThrow();
    expect(() => fechaCobroMensual({ ...base, montoCentavos: -1 }, 2027, 1)).toThrow();
    expect(() => proyectarCobros(base, 2027, 1, 121)).toThrow();
  });
});
