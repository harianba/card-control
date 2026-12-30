import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MessageService } from 'primeng/api';

import type { Movimiento, TarjetaCredito } from '../../core/models';

import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';

import { ConfirmacionesCobrosRepository } from '../../core/repositories/confirmaciones-cobros.repository';

import type { ConfirmacionCobroPersistida } from '../suscripciones/domain/confirmacion-cobros';

import { CompraForm, type CompraFormulario } from '../dashboard/components/compra-form';

import { MovimientosTabla } from './components/movimientos-tabla';

import { MovimientosService } from './services/movimientos.service';

import { MovimientosPage } from './movimientos-page';

const tarjeta: TarjetaCredito = {
  id: 'likeu',
  nombre: 'LikeU',
  banco: 'Santander',
  color: '#ef4444',
  diaCorte: 12,
  diasParaPago: 20,
  activa: true,
};

const compra: Movimiento = {
  id: 'compra-1',
  tarjetaId: tarjeta.id,
  periodoId: 'likeu-2027-01',
  tipo: 'COMPRA',
  establecimiento: 'Amazon',
  montoCentavos: 40000,
  fecha: '2026-12-26',
};

const nuevaCompra: Movimiento = {
  ...compra,
  id: 'compra-2',
  establecimiento: 'Walmart',
  montoCentavos: 25000,
};

const datosFormulario: CompraFormulario = {
  tipo: 'COMPRA',
  tarjetaId: tarjeta.id,
  establecimiento: 'Walmart',
  fecha: '2026-12-26',
  monto: 250,
  plazo: 3,
};

const confirmacion: ConfirmacionCobroPersistida = {
  id: JSON.stringify(['suscripcion-1', '2026-12-26']),
  suscripcionId: 'suscripcion-1',
  fechaProgramada: '2026-12-26',
  movimientoId: compra.id,
};

describe('MovimientosPage', () => {
  const cargarTodo = vi.fn();
  const obtenerTodasConfirmaciones = vi.fn();
  const registrarMovimiento = vi.fn();

  let fixture: ReturnType<typeof TestBed.createComponent<MovimientosPage>>;

  let messages: MessageService;

  function obtenerFormulario(): CompraForm {
    return fixture.debugElement.query(By.directive(CompraForm)).componentInstance as CompraForm;
  }

  function obtenerTabla(): MovimientosTabla {
    return fixture.debugElement.query(By.directive(MovimientosTabla)).componentInstance as MovimientosTabla;
  }

  async function actualizarVista(): Promise<void> {
    await vi.waitFor(() => {
      expect(cargarTodo).toHaveBeenCalledOnce();
      expect(obtenerTodasConfirmaciones).toHaveBeenCalledOnce();
    });

    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    cargarTodo.mockReset();
    obtenerTodasConfirmaciones.mockReset();
    registrarMovimiento.mockReset();

    cargarTodo.mockResolvedValue({
      tarjetas: [tarjeta],
      movimientos: [compra],
    });

    obtenerTodasConfirmaciones.mockResolvedValue([confirmacion]);

    registrarMovimiento.mockResolvedValue({
      anio: 2027,
      mes: 1,
      tipo: 'COMPRA',
    });

    await TestBed.configureTestingModule({
      imports: [MovimientosPage],
      providers: [
        {
          provide: TarjetasRepository,
          useValue: { cargarTodo },
        },
        {
          provide: ConfirmacionesCobrosRepository,
          useValue: { obtenerTodasConfirmaciones },
        },
        {
          provide: MovimientosService,
          useValue: {
            registrar: registrarMovimiento,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MovimientosPage);

    messages = fixture.debugElement.injector.get(MessageService);

    fixture.detectChanges();

    await actualizarVista();
  });

  it('carga las tarjetas al iniciar', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(obtenerFormulario().tarjetas()).toEqual([tarjeta]);
    });
  });

  it('carga movimientos y confirmaciones', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      const tabla = obtenerTabla();

      expect(tabla.movimientosDisponibles()).toEqual([compra]);

      expect(tabla.movimientos()).toHaveLength(1);

      expect(tabla.movimientos()[0].origen).toBe('SUSCRIPCION_VINCULADA');
    });
  });

  it('registra una compra correctamente', async () => {
    const formulario = obtenerFormulario();

    const notificacion = vi.spyOn(messages, 'add');

    formulario.guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      expect(registrarMovimiento).toHaveBeenCalledOnce();
    });

    expect(registrarMovimiento).toHaveBeenCalledWith(datosFormulario, [tarjeta]);

    await vi.waitFor(() => {
      expect(notificacion).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: 'success',
          summary: 'Compra registrada',
          detail: 'Periodo de facturación: Enero 2027',
        }),
      );
    });
  });

  it('actualiza el historial después de registrar una compra', async () => {
    cargarTodo.mockResolvedValue({
      tarjetas: [tarjeta],
      movimientos: [compra, nuevaCompra],
    });
    // El componente ya realizó la carga inicial.
    // La siguiente consulta devolverá ambos movimientos.

    const formulario = obtenerFormulario();

    formulario.guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      expect(cargarTodo).toHaveBeenCalledTimes(2);
    });

    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(obtenerTabla().movimientosDisponibles()).toHaveLength(2);
    });
  });

  it('muestra un error cuando falla el registro', async () => {
    registrarMovimiento.mockRejectedValueOnce(new Error('Fallo de persistencia'));

    const notificacion = vi.spyOn(messages, 'add');

    obtenerFormulario().guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      expect(notificacion).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: 'error',
          summary: 'No se pudo registrar la compra',
          detail: 'Fallo de persistencia',
        }),
      );
    });

    expect(obtenerTabla().movimientosDisponibles()).toHaveLength(1);
  });

  it('impide registros simultáneos', async () => {
    let resolverRegistro: ((valor: { anio: number; mes: number; tipo: 'COMPRA' }) => void) | undefined;

    registrarMovimiento.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolverRegistro = resolve;
        }),
    );

    const formulario = obtenerFormulario();

    formulario.guardar.emit(datosFormulario);
    formulario.guardar.emit(datosFormulario);

    expect(registrarMovimiento).toHaveBeenCalledOnce();

    resolverRegistro?.({
      anio: 2027,
      mes: 1,
      tipo: 'COMPRA',
    });

    await actualizarVista();
  });

  it('actualiza los filtros desde la tabla', async () => {
    const tabla = obtenerTabla();

    tabla.filtrosChange.emit({
      tarjetaId: 'likeu',
      periodoId: null,
      origen: null,
    });

    await actualizarVista();

    expect(obtenerTabla().filtros()).toEqual({
      tarjetaId: 'likeu',
      periodoId: null,
      origen: null,
    });
  });
});
