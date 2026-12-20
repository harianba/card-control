import { describe, expect, it } from 'vitest';
import { crearPeriodoVigente, diaCorteVigente, periodoDeFechaVigente } from './cortes-vigentes';
import type { ConfiguracionCorte, TarjetaCredito } from './models';

const tarjeta: TarjetaCredito = {
  id: 't1',
  nombre: 'BBVA',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};
const reglas: ConfiguracionCorte[] = [
  { id: 't1-2027-02', tarjetaId: 't1', desdePeriodo: '2027-02', diaCorte: 20 },
  { id: 't1-2027-06', tarjetaId: 't1', desdePeriodo: '2027-06', diaCorte: 25 },
];

describe('Cortes: multiples vigencias futuras', () => {
  it.each([
    [2027, 1, 15],
    [2027, 2, 20],
    [2027, 5, 20],
    [2027, 6, 25],
    [2027, 7, 25],
  ])('resuelve %i-%i con corte dia %i', (anio, mes, esperado) => {
    expect(diaCorteVigente(tarjeta, anio, mes, reglas)).toBe(esperado);
  });

  it('mantiene continuidad al pasar del corte 20 al 25', () => {
    const mayo = crearPeriodoVigente(tarjeta, 2027, 5, reglas);
    const junio = crearPeriodoVigente(tarjeta, 2027, 6, reglas);
    const julio = crearPeriodoVigente(tarjeta, 2027, 7, reglas);
    expect(mayo.fechaCorte).toBe('2027-05-20');
    expect(junio.fechaInicio).toBe('2027-05-21');
    expect(junio.fechaCorte).toBe('2027-06-25');
    expect(julio.fechaInicio).toBe('2027-06-26');
  });

  it('asigna una compra posterior al corte de mayo al periodo de junio', () => {
    expect(periodoDeFechaVigente(tarjeta, '2027-05-23', reglas).id).toBe('t1-2027-06');
  });

  it('ignora configuraciones pertenecientes a otra tarjeta', () => {
    const otras: ConfiguracionCorte[] = [{ id: 't2-2027-01', tarjetaId: 't2', desdePeriodo: '2027-01', diaCorte: 2 }];
    expect(diaCorteVigente(tarjeta, 2027, 3, otras)).toBe(15);
  });

  it('usa el ultimo dia real del mes para corte 31 en febrero', () => {
    const reglas31: ConfiguracionCorte[] = [
      { id: 't1-2028-01', tarjetaId: 't1', desdePeriodo: '2028-01', diaCorte: 31 },
    ];
    expect(crearPeriodoVigente(tarjeta, 2028, 2, reglas31).fechaCorte).toBe('2028-02-29');
  });
});
