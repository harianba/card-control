import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageService } from 'primeng/api';
import type { MensualidadMSI, PlanMSI, TarjetaCredito } from '../../core/models';
import { periodoDeFechaVigente } from '../../core/cortes-vigentes';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { CompraForm, type CompraFormulario } from '../dashboard/components/compra-form';
import { MovimientosService } from '../movimientos/services/movimientos.service';
import { PlanesMsiTabla } from './components/planes-msi-tabla';
import { MsiPage } from './msi-page';
import { DetalleMsiDialog } from './components/detalle-msi-dialog';

const tarjeta: TarjetaCredito = {
  id: 'likeu',
  nombre: 'LikeU',
  banco: 'Santander',
  color: '#ef4444',
  diaCorte: 12,
  diasParaPago: 20,
  activa: true,
};

const datosFormulario: CompraFormulario = {
  tipo: 'MSI',
  tarjetaId: tarjeta.id,
  establecimiento: 'Amazon',
  fecha: '2026-12-26',
  monto: 1200,
  plazo: 6,
};

function periodoActual(): {
  id: string;
  anio: number;
  mes: number;
} {
  const hoy = new Date().toLocaleDateString('en-CA');

  return periodoDeFechaVigente(tarjeta, hoy, []);
}

function crearDatosMSI(): {
  plan: PlanMSI;
  mensualidades: MensualidadMSI[];
} {
  const periodo = periodoActual();

  const plan: PlanMSI = {
    id: 'plan-amazon',
    tarjetaId: tarjeta.id,
    establecimiento: 'Amazon',
    montoCentavos: 120000,
    numeroMeses: 6,
    fechaCompra: datosFormulario.fecha,
    primerPeriodoId: periodo.id,
  };

  const mensualidades: MensualidadMSI[] = Array.from({ length: 6 }, (_, indice) => {
    const fecha = new Date(Date.UTC(periodo.anio, periodo.mes - 1 + indice, 1));

    const anio = fecha.getUTCFullYear();
    const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0');

    return {
      id: `plan-amazon-${indice + 1}`,
      planId: plan.id,
      periodoId: `${tarjeta.id}-${anio}-${mes}`,
      numeroPago: indice + 1,
      montoCentavos: 20000,
    };
  });

  return { plan, mensualidades };
}

describe('MsiPage', () => {
  const cargarTodo = vi.fn();
  const obtenerConfiguracionesCorte = vi.fn();
  const registrar = vi.fn();

  let fixture: ReturnType<typeof TestBed.createComponent<MsiPage>>;

  let messages: MessageService;

  function formulario(): CompraForm {
    return fixture.debugElement.query(By.directive(CompraForm)).componentInstance as CompraForm;
  }

  function tabla(): PlanesMsiTabla {
    return fixture.debugElement.query(By.directive(PlanesMsiTabla)).componentInstance as PlanesMsiTabla;
  }

  function dialogo(): DetalleMsiDialog {
    return fixture.debugElement.query(By.directive(DetalleMsiDialog)).componentInstance as DetalleMsiDialog;
  }

  async function actualizarVista(): Promise<void> {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(formulario().tarjetas()).toEqual([tarjeta]);
    });
  }

  beforeEach(async () => {
    cargarTodo.mockReset();
    obtenerConfiguracionesCorte.mockReset();
    registrar.mockReset();

    const datos = crearDatosMSI();

    cargarTodo.mockResolvedValue({
      tarjetas: [tarjeta],
      planes: [datos.plan],
      mensualidades: datos.mensualidades,
    });

    obtenerConfiguracionesCorte.mockResolvedValue([]);

    const periodo = periodoActual();

    registrar.mockResolvedValue({
      anio: periodo.anio,
      mes: periodo.mes,
      tipo: 'MSI',
    });

    await TestBed.configureTestingModule({
      imports: [MsiPage],
      providers: [
        {
          provide: TarjetasRepository,
          useValue: {
            cargarTodo,
            obtenerConfiguracionesCorte,
          },
        },
        {
          provide: MovimientosService,
          useValue: {
            registrar,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MsiPage);

    messages = fixture.debugElement.injector.get(MessageService);

    fixture.detectChanges();

    await actualizarVista();
  });

  it('carga las tarjetas al iniciar', () => {
    expect(formulario().tarjetas()).toEqual([tarjeta]);
  });

  it('consulta las configuraciones de corte', () => {
    expect(obtenerConfiguracionesCorte).toHaveBeenCalledWith(tarjeta.id);
  });

  it('carga los planes MSI registrados', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    expect(tabla().planes()[0].planId).toBe('plan-amazon');
  });

  it('calcula el resumen del plan', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    const resumen = tabla().planes()[0];

    expect(resumen.montoOriginalCentavos).toBe(120000);

    expect(resumen.numeroMeses).toBe(6);

    expect(resumen.cuotasPeriodo).toBe(1);

    expect(resumen.cuotasFuturas).toBe(5);

    expect(resumen.montoFuturoCentavos).toBe(100000);
  });

  it('registra un plan MSI correctamente', async () => {
    const notificacion = vi.spyOn(messages, 'add');

    formulario().guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      expect(registrar).toHaveBeenCalledOnce();
    });

    expect(registrar).toHaveBeenCalledWith(datosFormulario, [tarjeta]);

    await vi.waitFor(() => {
      expect(notificacion).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: 'success',
          summary: 'Plan MSI registrado',
        }),
      );
    });
  });

  it('actualiza los planes después de registrar', async () => {
    const datos = crearDatosMSI();

    const segundoPlan: PlanMSI = {
      ...datos.plan,
      id: 'plan-walmart',
      establecimiento: 'Walmart',
    };

    const segundasCuotas = datos.mensualidades.map(cuota => ({
      ...cuota,
      id: cuota.id.replace('plan-amazon', 'plan-walmart'),
      planId: segundoPlan.id,
    }));

    cargarTodo.mockResolvedValue({
      tarjetas: [tarjeta],
      planes: [datos.plan, segundoPlan],
      mensualidades: [...datos.mensualidades, ...segundasCuotas],
    });

    formulario().guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(2);
    });
  });

  it('muestra un error cuando falla el registro', async () => {
    registrar.mockRejectedValueOnce(new Error('Fallo de persistencia'));

    const notificacion = vi.spyOn(messages, 'add');

    formulario().guardar.emit(datosFormulario);

    await vi.waitFor(() => {
      expect(notificacion).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: 'error',
          summary: 'No se pudo registrar el plan MSI',
          detail: 'Fallo de persistencia',
        }),
      );
    });

    expect(tabla().planes()).toHaveLength(1);
  });

  it('impide registros simultáneos', async () => {
    let resolverRegistro: ((resultado: { anio: number; mes: number; tipo: 'MSI' }) => void) | undefined;

    registrar.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolverRegistro = resolve;
        }),
    );

    formulario().guardar.emit(datosFormulario);
    formulario().guardar.emit(datosFormulario);

    expect(registrar).toHaveBeenCalledOnce();

    const periodo = periodoActual();

    resolverRegistro?.({
      anio: periodo.anio,
      mes: periodo.mes,
      tipo: 'MSI',
    });

    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(cargarTodo).toHaveBeenCalledTimes(2);
    });
  });

  it('abre el detalle del plan seleccionado', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    const planId = tabla().planes()[0].planId;

    tabla().verMensualidades.emit(planId);

    fixture.detectChanges();

    expect(dialogo().visible()).toBe(true);

    expect(dialogo().plan()?.planId).toBe(planId);
  });

  it('proporciona las mensualidades del plan al diálogo', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    tabla().verMensualidades.emit(tabla().planes()[0].planId);

    fixture.detectChanges();

    expect(dialogo().mensualidades()).toHaveLength(6);

    expect(
      dialogo()
        .mensualidades()
        .map(cuota => cuota.numeroPago),
    ).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('cierra el diálogo y limpia la selección', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    tabla().verMensualidades.emit(tabla().planes()[0].planId);

    fixture.detectChanges();

    expect(dialogo().visible()).toBe(true);

    dialogo().cerrar.emit();

    fixture.detectChanges();

    expect(dialogo().visible()).toBe(false);
    expect(dialogo().plan()).toBeNull();
    expect(dialogo().mensualidades()).toEqual([]);
  });

  it('permite reabrir el detalle después de cerrarlo', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();

      expect(tabla().planes()).toHaveLength(1);
    });

    const planId = tabla().planes()[0].planId;

    tabla().verMensualidades.emit(planId);

    fixture.detectChanges();

    dialogo().cerrar.emit();

    fixture.detectChanges();

    expect(dialogo().visible()).toBe(false);

    tabla().verMensualidades.emit(planId);

    fixture.detectChanges();

    expect(dialogo().visible()).toBe(true);
    expect(dialogo().plan()?.planId).toBe(planId);
    expect(dialogo().mensualidades()).toHaveLength(6);
  });
});
