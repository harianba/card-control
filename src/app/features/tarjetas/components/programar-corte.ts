import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { crearPeriodoVigente } from '../../../core/cortes-vigentes';
import { computed, ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { FieldsetModule } from 'primeng/fieldset';
import { InputNumberModule } from 'primeng/inputnumber';
import { TarjetaCredito, ConfiguracionCorte } from '../../../core/models';
import { DatePickerModule } from 'primeng/datepicker';
import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';

export interface ProgramacionCorte {
  tarjetaId: string;
  desdePeriodo: string;
  diaCorte: number;
}
@Component({
  standalone: true,
  selector: 'app-programar-corte',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    FieldsetModule,
    InputNumberModule,
    DatePickerModule,
    FechaPresentacionPipe,
  ],
  template: `
    <p-fieldset legend="Programar cambio de fecha de corte">
      <p>El cambio aplica a partir del mes de corte elegido. No altera periodos anteriores.</p>
      <form [formGroup]="form" (ngSubmit)="programar()" class="cc-admin-fields">
        <label for="diaCorte"
          >Nuevo día de corte
          <p-input-number id="diaCorte" formControlName="diaCorte" [min]="1" [max]="31" [useGrouping]="false" />
        </label>
        <label for="diaCorte">
          Primer periodo de aplicación
          <p-date-picker
            id="diaCorte"
            formControlName="desdePeriodo"
            view="month"
            dateFormat="mm/yy"
            [minDate]="fechaMinima"
            [showIcon]="true"
            [readonlyInput]="true"
            appendTo="body"
            placeholder="Selecciona mes y año" />
        </label>
        <div class="cc-admin-actions">
          <p-button
            type="submit"
            label="Programar corte"
            icon="pi pi-calendar-plus"
            [disabled]="form.invalid || guardando()"
            [loading]="guardando()" />
        </div>
      </form>
      @if (periodosPrevisualizados().length) {
        <div class="cc-cut-preview" aria-live="polite">
          <h3>Vista previa de los próximos 3 cortes</h3>
          <ul>
            @for (periodo of periodosPrevisualizados(); track periodo.id) {
              <li>
                <strong>{{ periodo.nombre }}</strong>: {{ periodo.fechaInicio | fechaPresentacion: 'larga' }} al
                {{ periodo.fechaCorte | fechaPresentacion: 'larga' }}.
              </li>
            }
          </ul>
          <small>Proyección de fechas. Guardar puede rechazarse si existen movimientos o MSI afectados.</small>
        </div>
      }
      @if (configuraciones().length) {
        <h3>Cambios programados</h3>
        <ul>
          @for (regla of configuraciones(); track regla.id) {
            <li>Desde {{ regla.desdePeriodo | fechaPresentacion }}: corte día {{ regla.diaCorte }}</li>
          }
        </ul>
      }
      <small>Si existen compras, cuotas MSI, pagos o vencimientos en periodos afectados, se rechazará el cambio.</small>
    </p-fieldset>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgramarCorte {
  readonly tarjeta = input.required<TarjetaCredito>();
  readonly configuraciones = input.required<ConfiguracionCorte[]>();
  readonly guardando = input(false);
  readonly guardar = output<ProgramacionCorte>();
  private readonly fb = inject(FormBuilder);
  readonly minimoMes = ((): string => {
    const hoy = new Date();
    const siguiente = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
    return `${siguiente.getFullYear()}-${String(siguiente.getMonth() + 1).padStart(2, '0')}`;
  })();

  readonly fechaMinima = ((): Date => {
    const hoy = new Date();

    return new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
  })();

  protected readonly form = this.fb.group({
    diaCorte: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(31),
      Validators.pattern(/^\d+$/),
    ]),
    desdePeriodo: this.fb.control<Date | null>(null, Validators.required),
  });

  private readonly cambiosFormulario = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  protected readonly periodosPrevisualizados = computed(() => {
    const cambios = this.cambiosFormulario();
    const fecha = cambios.desdePeriodo;
    const dia = cambios.diaCorte;
    if (
      !(fecha instanceof Date) ||
      Number.isNaN(fecha.getTime()) ||
      !Number.isInteger(dia) ||
      dia === null ||
      dia === undefined ||
      dia < 1 ||
      dia > 31
    )
      return [];
    const anio = fecha.getFullYear();
    const mes = fecha.getMonth() + 1;
    const desdePeriodo = `${anio}-${String(mes).padStart(2, '0')}`;
    if (desdePeriodo < this.minimoMes) return [];
    const tarjeta = this.tarjeta();
    const regla = {
      id: `${tarjeta.id}-${desdePeriodo}`,
      tarjetaId: tarjeta.id,
      desdePeriodo,
      diaCorte: dia,
    };
    const reglas = [...this.configuraciones().filter(r => r.id !== regla.id), regla];
    return Array.from({ length: 3 }, (_, i) => {
      const fechaMes = new Date(anio, mes - 1 + i, 1);
      const periodo = crearPeriodoVigente(tarjeta, fechaMes.getFullYear(), fechaMes.getMonth() + 1, reglas);
      return {
        ...periodo,
        nombre: new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(fechaMes),
      };
    });
  });

  protected programar(): void {
    if (this.guardando() || this.form.invalid) {
      return;
    }

    const { diaCorte, desdePeriodo } = this.form.getRawValue();

    if (
      diaCorte === null ||
      !Number.isInteger(diaCorte) ||
      !(desdePeriodo instanceof Date) ||
      Number.isNaN(desdePeriodo.getTime())
    ) {
      return;
    }

    const periodo = new Date(desdePeriodo.getFullYear(), desdePeriodo.getMonth(), 1);

    if (periodo < this.fechaMinima) {
      return;
    }

    const anio = periodo.getFullYear();
    const mes = String(periodo.getMonth() + 1).padStart(2, '0');

    this.guardar.emit({
      tarjetaId: this.tarjeta().id,
      diaCorte,
      desdePeriodo: `${anio}-${mes}`,
    });
  }
}
