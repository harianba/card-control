import { describe, expect, it } from 'vitest';
import { crearPeriodoVigente, periodoDeFechaVigente } from './cortes-vigentes';
import type { TarjetaCredito, ConfiguracionCorte } from './models';

const tarjeta: TarjetaCredito = {
  id: 't1',
  nombre: 'BBVA',
  banco: 'BBVA',
  color: '#2563eb',
  diaCorte: 15,
  diasParaPago: 20,
  activa: true,
};
const reglas: ConfiguracionCorte[] = [{ id: 't1-2027-02', tarjetaId: 't1', desdePeriodo: '2027-02', diaCorte: 20 }];
describe('Cortes con vigencia', () => {
  it('conserva los cortes anteriores', () => {
    expect(crearPeriodoVigente(tarjeta, 2027, 1, reglas).fechaCorte).toBe('2027-01-15');
  });
  it('inicia el nuevo periodo justo después del corte anterior', () => {
    const p = crearPeriodoVigente(tarjeta, 2027, 2, reglas);
    expect(p.fechaInicio).toBe('2027-01-16');
    expect(p.fechaCorte).toBe('2027-02-20');
  });
  it('el siguiente periodo inicia después del nuevo corte', () => {
    expect(crearPeriodoVigente(tarjeta, 2027, 3, reglas).fechaInicio).toBe('2027-02-21');
  });
  it('asigna compra del 18 de enero al corte de febrero', () => {
    expect(periodoDeFechaVigente(tarjeta, '2027-01-18', reglas).id).toBe('t1-2027-02');
  });
});
