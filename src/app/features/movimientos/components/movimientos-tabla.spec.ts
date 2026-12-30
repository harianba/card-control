import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Movimiento, TarjetaCredito } from '../../../core/models';
import { ORIGEN_MOVIMIENTO } from '../domain/origen-movimiento';
import type { FiltrosMovimientos, MovimientoFiltrado } from '../domain/filtrar-movimientos';
import { MovimientosTabla } from './movimientos-tabla';

const tarjetas: TarjetaCredito[] = [
  {
    id: 'likeu',
    nombre: 'LikeU',
    banco: 'Santander',
    color: '#ef4444',
    diaCorte: 12,
    diasParaPago: 20,
    activa: true,
  },
  {
    id: 'bbva',
    nombre: 'BBVA',
    banco: 'BBVA',
    color: '#2563eb',
    diaCorte: 15,
    diasParaPago: 20,
    activa: true,
  },
];

const movimientos: Movimiento[] = [
  {
    id: 'm1',
    tarjetaId: 'likeu',
    periodoId: 'likeu-2027-01',
    tipo: 'COMPRA',
    establecimiento: 'Amazon',
    montoCentavos: 40000,
    fecha: '2026-12-26',
  },
  {
    id: 'm2',
    tarjetaId: 'likeu',
    periodoId: 'likeu-2027-02',
    tipo: 'COMPRA',
    establecimiento: 'Netflix',
    montoCentavos: 19900,
    fecha: '2027-01-28',
    suscripcionId: 'netflix',
  },
  {
    id: 'm3',
    tarjetaId: 'bbva',
    periodoId: 'bbva-2027-01',
    tipo: 'COMPRA',
    establecimiento: 'Spotify',
    montoCentavos: 12900,
    fecha: '2026-12-27',
  },
];

const movimientosFiltrados: MovimientoFiltrado[] = [
  { movimiento: movimientos[0], origen: ORIGEN_MOVIMIENTO.MANUAL },
  { movimiento: movimientos[1], origen: ORIGEN_MOVIMIENTO.SUSCRIPCION },
  { movimiento: movimientos[2], origen: ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA },
];

const filtrosIniciales: FiltrosMovimientos = {
  tarjetaId: null,
  periodoId: null,
  origen: null,
};

describe('MovimientosTabla', () => {
  let component: MovimientosTabla;
  let fixture: ReturnType<typeof TestBed.createComponent<MovimientosTabla>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovimientosTabla],
    }).compileComponents();

    fixture = TestBed.createComponent(MovimientosTabla);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('tarjetas', tarjetas);
    fixture.componentRef.setInput('movimientos', movimientosFiltrados);
    fixture.componentRef.setInput('movimientosDisponibles', movimientos);
    fixture.componentRef.setInput('filtros', filtrosIniciales);

    fixture.detectChanges();
  });

  it('crea el componente correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('genera opciones de periodos para todas las tarjetas', () => {
    const opciones = (component as any).opcionesPeriodos();

    expect(opciones).toEqual(
      expect.arrayContaining([
        { label: 'LikeU · Enero 2027', value: 'likeu-2027-01' },
        { label: 'LikeU · Febrero 2027', value: 'likeu-2027-02' },
        { label: 'BBVA · Enero 2027', value: 'bbva-2027-01' },
      ]),
    );
  });

  it('limita los periodos a la tarjeta seleccionada', () => {
    fixture.componentRef.setInput('filtros', {
      ...filtrosIniciales,
      tarjetaId: 'likeu',
    });

    fixture.detectChanges();

    const opciones = (component as any).opcionesPeriodos();

    expect(opciones).toHaveLength(3);

    expect(opciones.every((o: { value: string | null }) => o.value === null || o.value.startsWith('likeu-'))).toBe(
      true,
    );
  });

  it('restablece el periodo cuando cambia la tarjeta', () => {
    const emitir = vi.spyOn(component.filtrosChange, 'emit');

    (component as any).actualizarFiltro('tarjetaId', 'bbva');

    expect(emitir).toHaveBeenCalledWith({
      tarjetaId: 'bbva',
      periodoId: null,
      origen: null,
    });
  });

  it('conserva el periodo cuando cambia el origen', () => {
    fixture.componentRef.setInput('filtros', {
      tarjetaId: 'likeu',
      periodoId: 'likeu-2027-01',
      origen: null,
    });

    fixture.detectChanges();

    const emitir = vi.spyOn(component.filtrosChange, 'emit');

    (component as any).actualizarFiltro('origen', ORIGEN_MOVIMIENTO.MANUAL);

    expect(emitir).toHaveBeenCalledWith({
      tarjetaId: 'likeu',
      periodoId: 'likeu-2027-01',
      origen: ORIGEN_MOVIMIENTO.MANUAL,
    });
  });

  it('presenta correctamente el origen de una compra vinculada', () => {
    expect((component as any).etiquetaOrigen(ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA)).toBe('Vinculada');
  });

  it('calcula el total de los movimientos visibles', () => {
    expect((component as any).total()).toBe(72800);
  });
});
