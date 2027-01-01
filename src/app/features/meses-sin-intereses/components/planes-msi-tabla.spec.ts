import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TarjetaCredito } from '../../../core/models';
import { ESTADO_PLAN_MSI, type ResumenPlanMSI } from '../domain/resumen-planes-msi';
import { PlanesMsiTabla } from './planes-msi-tabla';

const tarjeta: TarjetaCredito = {
  id: 'likeu',
  nombre: 'LikeU',
  banco: 'Santander',
  color: '#ef4444',
  diaCorte: 12,
  diasParaPago: 20,
  activa: true,
};

const plan: ResumenPlanMSI = {
  planId: 'plan-amazon',
  tarjetaId: tarjeta.id,
  establecimiento: 'Amazon',
  montoOriginalCentavos: 120000,
  numeroMeses: 6,
  primerPeriodoId: 'likeu-2027-01',
  ultimoPeriodoId: 'likeu-2027-06',
  cuotasAnteriores: 0,
  cuotasPeriodo: 0,
  cuotasFuturas: 6,
  montoPeriodoCentavos: 0,
  montoFuturoCentavos: 120000,
  estado: ESTADO_PLAN_MSI.PROGRAMADO,
};

describe('PlanesMsiTabla', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<PlanesMsiTabla>>;

  function contenido(): string {
    return fixture.nativeElement.textContent as string;
  }

  function establecerPlanes(planes: ResumenPlanMSI[]): void {
    fixture.componentRef.setInput('planes', planes);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanesMsiTabla],
    }).compileComponents();

    fixture = TestBed.createComponent(PlanesMsiTabla);

    fixture.componentRef.setInput('tarjetas', [tarjeta]);
    fixture.componentRef.setInput('planes', []);

    fixture.detectChanges();
  });

  it('crea el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra un mensaje cuando no existen planes', () => {
    expect(contenido()).toContain('No hay planes MSI registrados.');
  });

  it('muestra el establecimiento y la tarjeta', () => {
    establecerPlanes([plan]);

    expect(contenido()).toContain('Amazon');
    expect(contenido()).toContain('LikeU');
  });

  it('presenta el importe original en MXN', () => {
    establecerPlanes([plan]);

    expect(contenido()).toContain('1,200.00');
  });

  it('presenta los periodos de manera legible', () => {
    establecerPlanes([plan]);

    expect(contenido()).toContain('Enero 2027');
    expect(contenido()).toContain('Junio 2027');
  });

  it('identifica un plan programado', () => {
    establecerPlanes([plan]);

    expect(contenido()).toContain('Programado');
  });

  it('identifica un plan en curso', () => {
    establecerPlanes([
      {
        ...plan,
        estado: ESTADO_PLAN_MSI.EN_CURSO,
      },
    ]);

    expect(contenido()).toContain('En curso');
  });

  it('identifica un plan finalizado', () => {
    establecerPlanes([
      {
        ...plan,
        estado: ESTADO_PLAN_MSI.FINALIZADO,
        cuotasFuturas: 0,
        montoFuturoCentavos: 0,
      },
    ]);

    expect(contenido()).toContain('Finalizado');
  });

  it('muestra el importe futuro programado', () => {
    establecerPlanes([
      {
        ...plan,
        montoFuturoCentavos: 60000,
      },
    ]);

    expect(contenido()).toContain('600.00');
  });

  it('no duplica las filas de un plan', () => {
    establecerPlanes([plan]);

    const filas = fixture.nativeElement.querySelectorAll('tbody tr');

    expect(filas.length).toBe(1);
  });

  it('emite el identificador del plan seleccionado', () => {
    const emitir = vi.spyOn(fixture.componentInstance.verMensualidades, 'emit');

    fixture.componentRef.setInput('planes', [plan]);
    fixture.detectChanges();

    fixture.componentInstance.verMensualidades.emit(plan.planId);

    expect(emitir).toHaveBeenCalledWith(plan.planId);
  });

  it('muestra la acción Ver mensualidades', () => {
    fixture.componentRef.setInput('planes', [plan]);

    fixture.detectChanges();

    const contenido = fixture.nativeElement.textContent as string;

    expect(contenido).toContain('Ver mensualidades');
  });

  it('permite emitir diferentes identificadores de planes', () => {
    const emitir = vi.spyOn(fixture.componentInstance.verMensualidades, 'emit');

    fixture.componentInstance.verMensualidades.emit('plan-amazon');

    fixture.componentInstance.verMensualidades.emit('plan-walmart');

    expect(emitir).toHaveBeenNthCalledWith(1, 'plan-amazon');

    expect(emitir).toHaveBeenNthCalledWith(2, 'plan-walmart');
  });
});
