import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetasService } from './tarjetas.service';

describe('TarjetasService', () => {
  const guardarTarjeta = vi.fn();
  let service: TarjetasService;
  const valida = { nombre: 'BBVA Azul', banco: 'BBVA', color: '#2563eb', diaCorte: 15, diasParaPago: 20 };
  beforeEach(() => {
    guardarTarjeta.mockReset().mockResolvedValue('id');
    TestBed.configureTestingModule({
      providers: [TarjetasService, { provide: TarjetasRepository, useValue: { guardarTarjeta } }],
    });
    service = TestBed.inject(TarjetasService);
  });
  it('guarda tarjeta activa con los datos validados', async () => {
    await service.registrar(valida);
    expect(guardarTarjeta).toHaveBeenCalledOnce();
    expect(guardarTarjeta).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'BBVA Azul', activa: true, diaCorte: 15 }),
    );
  });
  it.each([0, 32, 1.5])('rechaza día de corte %s', async diaCorte => {
    await expect(service.registrar({ ...valida, diaCorte })).rejects.toThrow();
    expect(guardarTarjeta).not.toHaveBeenCalled();
  });
  it('no persiste si falla la validación del banco', async () => {
    await expect(service.registrar({ ...valida, banco: '   ' })).rejects.toThrow();
    expect(guardarTarjeta).not.toHaveBeenCalled();
  });
  it('propaga fallos de IndexedDB', async () => {
    guardarTarjeta.mockRejectedValueOnce(new Error('Sin almacenamiento'));
    await expect(service.registrar(valida)).rejects.toThrow('Sin almacenamiento');
  });
});
