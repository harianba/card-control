import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { PagosService } from './pagos.service';

describe('PagosService', () => {
  const guardarPago = vi.fn();
  let service: PagosService;
  const datos = { tarjetaId: 't1', periodoId: 't1-2027-01', monto: 250.5 };
  beforeEach(() => {
    guardarPago.mockReset().mockResolvedValue('p1');
    TestBed.configureTestingModule({
      providers: [PagosService, { provide: TarjetasRepository, useValue: { guardarPago } }],
    });
    service = TestBed.inject(PagosService);
  });
  it('registra importe en centavos', async () => {
    await service.registrar(datos);
    expect(guardarPago).toHaveBeenCalledWith(
      expect.objectContaining({ tarjetaId: 't1', periodoId: 't1-2027-01', montoCentavos: 25050 }),
    );
  });
  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rechaza importe inválido %s', async monto => {
    await expect(service.registrar({ ...datos, monto })).rejects.toThrow();
    expect(guardarPago).not.toHaveBeenCalled();
  });
  it('propaga fallo de persistencia', async () => {
    guardarPago.mockRejectedValueOnce(new Error('No disponible'));
    await expect(service.registrar(datos)).rejects.toThrow('No disponible');
  });
});
