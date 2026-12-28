import { describe, expect, it } from 'vitest';
import { formatoPeriodo } from './formato-periodo';

describe('Formato de periodo de facturación', () => {
  it('presenta enero correctamente', () => {
    expect(formatoPeriodo(2027, 1)).toBe('Enero 2027');
  });

  it('presenta diciembre correctamente', () => {
    expect(formatoPeriodo(2026, 12)).toBe('Diciembre 2026');
  });

  it('rechaza meses inválidos', () => {
    expect(() => formatoPeriodo(2027, 0)).toThrow();
    expect(() => formatoPeriodo(2027, 13)).toThrow();
  });
});
