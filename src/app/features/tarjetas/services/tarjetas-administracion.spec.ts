import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetasService } from './tarjetas.service';

describe('TarjetasService: guardado administrativo', () => {
  const guardarAdministracion = vi.fn();
  let service: TarjetasService;
  const datos = { nombre: 'BBVA Azul', banco: 'BBVA', color: '#2563eb', activa: false };

  beforeEach(() => {
    guardarAdministracion.mockReset().mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [TarjetasService, { provide: TarjetasRepository, useValue: { guardarAdministracion } }],
    });
    service = TestBed.inject(TarjetasService);
  });

  it('guarda todos los campos en una sola operación', async () => {
    await service.guardarAdministracion('t1', datos);
    expect(guardarAdministracion).toHaveBeenCalledExactlyOnceWith('t1', datos);
  });

  it('normaliza espacios de nombre y banco', async () => {
    await service.guardarAdministracion('t1', { ...datos, nombre: ' BBVA Azul ', banco: ' BBVA ' });
    expect(guardarAdministracion).toHaveBeenCalledWith('t1', datos);
  });

  it.each(['', '2563eb', '#12345g'])('rechaza color inválido %s', async color => {
    await expect(service.guardarAdministracion('t1', { ...datos, color })).rejects.toThrow();
    expect(guardarAdministracion).not.toHaveBeenCalled();
  });

  it('rechaza identificador inexistente o vacío', async () => {
    await expect(service.guardarAdministracion(' ', datos)).rejects.toThrow();
    expect(guardarAdministracion).not.toHaveBeenCalled();
  });

  it('propaga errores del repositorio', async () => {
    guardarAdministracion.mockRejectedValueOnce(new Error('Error de IndexedDB'));
    await expect(service.guardarAdministracion('t1', datos)).rejects.toThrow('Error de IndexedDB');
  });
});
