import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { MovimientosService } from './movimientos.service';
import { TarjetaCredito } from '../../../core/models';

describe('MovimientosService', () => {
  const guardarMovimiento = vi.fn();
  const guardarPlan = vi.fn();
  const obtenerConfiguracionesCorte = vi.fn();
  const tarjetas: TarjetaCredito[] = [
    { id: 't1', nombre: 'BBVA', banco: 'BBVA', color: '#2563eb', diaCorte: 15, diasParaPago: 20, activa: true },
  ];
  let service: MovimientosService;
  const datos = {
    tipo: 'COMPRA' as const,
    tarjetaId: 't1',
    establecimiento: 'Amazon',
    fecha: '2026-12-18',
    monto: 1000,
    plazo: 3,
  };
  beforeEach(() => {
    guardarMovimiento.mockReset().mockResolvedValue('m1');
    guardarPlan.mockReset().mockResolvedValue(undefined);
    obtenerConfiguracionesCorte.mockReset().mockResolvedValue([]);
    TestBed.configureTestingModule({
      providers: [
        MovimientosService,
        { provide: TarjetasRepository, useValue: { guardarMovimiento, guardarPlan, obtenerConfiguracionesCorte } },
      ],
    });
    service = TestBed.inject(MovimientosService);
  });
  it('asigna compra después del corte a enero del siguiente año', async () => {
    const resultado = await service.registrar(datos, tarjetas);
    expect(resultado).toEqual({ anio: 2027, mes: 1, tipo: 'COMPRA' });
    expect(guardarMovimiento).toHaveBeenCalledWith(
      expect.objectContaining({ periodoId: 't1-2027-01', montoCentavos: 100000 }),
    );
  });
  it('genera 3 mensualidades que suman exactamente 1000 pesos', async () => {
    await service.registrar({ ...datos, tipo: 'MSI' }, tarjetas);
    expect(guardarPlan).toHaveBeenCalledOnce();
    const [plan, cuotas] = guardarPlan.mock.calls[0];
    expect(plan.numeroMeses).toBe(3);
    expect(cuotas.map((c: { montoCentavos: number }) => c.montoCentavos)).toEqual([33333, 33333, 33334]);
    expect(cuotas.map((c: { periodoId: string }) => c.periodoId)).toEqual(['t1-2027-01', 't1-2027-02', 't1-2027-03']);
    expect(guardarMovimiento).not.toHaveBeenCalled();
  });
  it('rechaza tarjeta inexistente', async () => {
    await expect(service.registrar({ ...datos, tarjetaId: 'desconocida' }, tarjetas)).rejects.toThrow();
    expect(guardarMovimiento).not.toHaveBeenCalled();
  });
  it('rechaza plazo MSI fuera de rango', async () => {
    await expect(service.registrar({ ...datos, tipo: 'MSI', plazo: 121 }, tarjetas)).rejects.toThrow();
    expect(guardarPlan).not.toHaveBeenCalled();
  });
  it('propaga errores de persistencia', async () => {
    guardarMovimiento.mockRejectedValueOnce(new Error('Fallo Dexie'));
    await expect(service.registrar(datos, tarjetas)).rejects.toThrow('Fallo Dexie');
  });
  it('debe utilizar el día de corte vigente', async () => {
    obtenerConfiguracionesCorte.mockResolvedValueOnce([
      {
        id: 't1-2027-02',
        tarjetaId: 't1',
        desdePeriodo: '2027-02',
        diaCorte: 20,
      },
    ]);

    const resultado = await service.registrar(
      {
        tipo: 'COMPRA',
        tarjetaId: 't1',
        establecimiento: 'Amazon',
        fecha: '2027-02-18',
        monto: 1000,
        plazo: 3,
      },
      tarjetas,
    );

    expect(resultado).toEqual({
      anio: 2027,
      mes: 2,
      tipo: 'COMPRA',
    });

    expect(guardarMovimiento).toHaveBeenCalledWith(
      expect.objectContaining({
        periodoId: 't1-2027-02',
        montoCentavos: 100000,
      }),
    );
  });
});
