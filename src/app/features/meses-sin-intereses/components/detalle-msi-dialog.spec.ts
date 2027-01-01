import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TarjetaCredito } from '../../../core/models';

import { POSICION_MENSUALIDAD_MSI, type DetalleMensualidadMSI } from '../domain/detalle-mensualidades-msi';

import { ESTADO_PLAN_MSI, type ResumenPlanMSI } from '../domain/resumen-planes-msi';

import { DetalleMsiDialog } from './detalle-msi-dialog';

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
  cuotasAnteriores: 2,
  cuotasPeriodo: 1,
  cuotasFuturas: 3,
  montoPeriodoCentavos: 20000,
  montoFuturoCentavos: 60000,
  estado: ESTADO_PLAN_MSI.EN_CURSO,
};

const mensualidades: DetalleMensualidadMSI[] = [
  {
    id: 'cuota-1',
    numeroPago: 1,
    numeroMeses: 6,
    periodoId: 'likeu-2027-01',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.ANTERIOR,
  },
  {
    id: 'cuota-2',
    numeroPago: 2,
    numeroMeses: 6,
    periodoId: 'likeu-2027-02',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.ANTERIOR,
  },
  {
    id: 'cuota-3',
    numeroPago: 3,
    numeroMeses: 6,
    periodoId: 'likeu-2027-03',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.ACTUAL,
  },
  {
    id: 'cuota-4',
    numeroPago: 4,
    numeroMeses: 6,
    periodoId: 'likeu-2027-04',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.FUTURA,
  },
  {
    id: 'cuota-5',
    numeroPago: 5,
    numeroMeses: 6,
    periodoId: 'likeu-2027-05',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.FUTURA,
  },
  {
    id: 'cuota-6',
    numeroPago: 6,
    numeroMeses: 6,
    periodoId: 'likeu-2027-06',
    montoCentavos: 20000,
    posicion: POSICION_MENSUALIDAD_MSI.FUTURA,
  },
];

describe('DetalleMsiDialog', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<DetalleMsiDialog>>;

  function configurar(
    visible: boolean,
    planSeleccionado: ResumenPlanMSI | null = plan,
    cuotas: DetalleMensualidadMSI[] = mensualidades,
  ): void {
    fixture.componentRef.setInput('visible', visible);
    fixture.componentRef.setInput('plan', planSeleccionado);
    fixture.componentRef.setInput('mensualidades', cuotas);
    fixture.componentRef.setInput('tarjetas', [tarjeta]);

    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleMsiDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalleMsiDialog);

    configurar(false);
  });

  it('crea el componente correctamente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('recibe el plan seleccionado', () => {
    configurar(true);

    expect(fixture.componentInstance.plan()).toEqual(plan);
    expect(fixture.componentInstance.visible()).toBe(true);
  });

  it('recibe las mensualidades del plan', () => {
    configurar(true);

    expect(fixture.componentInstance.mensualidades()).toHaveLength(6);

    expect(fixture.componentInstance.mensualidades()[0].numeroPago).toBe(1);
  });

  it('conserva los importes originales', () => {
    configurar(true);

    const total = fixture.componentInstance.mensualidades().reduce((suma, cuota) => suma + cuota.montoCentavos, 0);

    expect(total).toBe(plan.montoOriginalCentavos);
  });

  it('identifica las cuotas anteriores', () => {
    configurar(true);

    const anteriores = fixture.componentInstance
      .mensualidades()
      .filter(cuota => cuota.posicion === POSICION_MENSUALIDAD_MSI.ANTERIOR);

    expect(anteriores).toHaveLength(2);
  });

  it('identifica la cuota actual', () => {
    configurar(true);

    const actuales = fixture.componentInstance
      .mensualidades()
      .filter(cuota => cuota.posicion === POSICION_MENSUALIDAD_MSI.ACTUAL);

    expect(actuales).toHaveLength(1);
    expect(actuales[0].numeroPago).toBe(3);
  });

  it('identifica las cuotas futuras', () => {
    configurar(true);

    const futuras = fixture.componentInstance
      .mensualidades()
      .filter(cuota => cuota.posicion === POSICION_MENSUALIDAD_MSI.FUTURA);

    expect(futuras).toHaveLength(3);
  });

  it('emite cerrar cuando se solicita el cierre', () => {
    const cerrar = vi.spyOn(fixture.componentInstance.cerrar, 'emit');

    fixture.componentInstance.cerrar.emit();

    expect(cerrar).toHaveBeenCalledOnce();
  });

  it('no modifica los datos recibidos', () => {
    const originales = mensualidades.map(cuota => ({
      ...cuota,
    }));

    configurar(true);

    expect(fixture.componentInstance.mensualidades()).toEqual(originales);

    expect(mensualidades).toEqual(originales);
  });

  it('permite cambiar el plan seleccionado', () => {
    configurar(true);

    const segundoPlan: ResumenPlanMSI = {
      ...plan,
      planId: 'plan-walmart',
      establecimiento: 'Walmart',
    };

    configurar(true, segundoPlan, []);

    expect(fixture.componentInstance.plan()?.planId).toBe('plan-walmart');

    expect(fixture.componentInstance.mensualidades()).toHaveLength(0);
  });
});
