import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';

import {
  FRECUENCIA_MENSUAL,
  type FrecuenciaMensual,
  type Suscripcion,
  type TarjetaCredito,
} from '../../../core/models';

export interface SuscripcionFormulario {
  tarjetaId: string;
  nombre: string;
  montoCentavos: number;
  frecuencia: FrecuenciaMensual;
  proximoCobro: string;
}

function fechaLocalAISO(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

function fechaISOALocal(valor: string): Date {
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

@Component({
  selector: 'app-suscripcion-form',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, SelectModule, InputNumberModule, InputTextModule, DatePickerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="guardar()" class="cc-admin-form">
      <div class="cc-admin-fields">
        <label for="sub-tarjeta">
          Tarjeta
          <p-select
            inputId="sub-tarjeta"
            formControlName="tarjetaId"
            [options]="tarjetas()"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Selecciona una tarjeta" />
        </label>

        <label for="sub-nombre">
          Nombre
          <input pInputText id="sub-nombre" formControlName="nombre" />
        </label>

        <label for="sub-monto">
          Importe (MXN)
          <p-input-number
            inputId="sub-monto"
            formControlName="monto"
            mode="currency"
            currency="MXN"
            locale="es-MX"
            [min]="0.01" />
        </label>

        <label for="sub-frecuencia">
          Frecuencia
          <p-select
            inputId="sub-frecuencia"
            formControlName="frecuencia"
            [options]="frecuencias"
            optionLabel="label"
            optionValue="value" />
        </label>

        <label for="sub-fecha">
          Próximo cobro
          <p-date-picker
            inputId="sub-fecha"
            formControlName="proximoCobro"
            dateFormat="dd/mm/yy"
            [showIcon]="true"
            [showButtonBar]="true"
            [readonlyInput]="true" />
        </label>
      </div>

      <p-button
        type="submit"
        [label]="suscripcion() ? 'Actualizar' : 'Guardar suscripción'"
        [disabled]="form.invalid || guardando()"
        [loading]="guardando()" />

      @if (suscripcion()) {
        <p-button type="button" label="Cancelar edición" severity="secondary" (onClick)="cancelar()" />
      }
    </form>
  `,
})
export class SuscripcionForm {
  private readonly fb = inject(FormBuilder);

  readonly tarjetas = input.required<TarjetaCredito[]>();
  readonly suscripcion = input<Suscripcion | null>(null);
  readonly guardando = input(false);

  readonly guardarDatos = output<SuscripcionFormulario>();
  readonly cancelarEdicion = output<void>();
  readonly errorFormulario = output<string>();

  protected readonly frecuencias = [
    { label: 'Mensual', value: FRECUENCIA_MENSUAL.MENSUAL },
    { label: 'Anual', value: FRECUENCIA_MENSUAL.ANUAL },
  ];

  protected readonly form = this.fb.group({
    tarjetaId: this.fb.nonNullable.control('', Validators.required),
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(120)]),
    monto: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    frecuencia: this.fb.nonNullable.control<FrecuenciaMensual>(FRECUENCIA_MENSUAL.MENSUAL),
    proximoCobro: this.fb.control<Date | null>(null, Validators.required),
  });

  constructor() {
    effect(() => {
      const s = this.suscripcion();

      if (s) {
        this.form.setValue({
          tarjetaId: s.tarjetaId,
          nombre: s.nombre,
          monto: s.montoCentavos / 100,
          frecuencia: s.frecuencia,
          proximoCobro: fechaISOALocal(s.proximoCobro),
        });

        this.form.controls.tarjetaId.disable();
      } else {
        this.form.controls.tarjetaId.enable();
        this.form.reset({
          tarjetaId: '',
          nombre: '',
          monto: null,
          frecuencia: FRECUENCIA_MENSUAL.MENSUAL,
          proximoCobro: null,
        });
      }
    });
  }

  protected guardar(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.guardando()) return;

    const v = this.form.getRawValue();

    if (
      v.monto === null ||
      !Number.isFinite(v.monto) ||
      !(v.proximoCobro instanceof Date) ||
      !Number.isFinite(v.proximoCobro.getTime())
    ) {
      return;
    }

    const montoCentavos = Math.round(v.monto * 100);

    if (Math.abs(v.monto * 100 - montoCentavos) > 0.000001) {
      this.errorFormulario.emit('Solo se permiten dos decimales.');
      return;
    }

    this.guardarDatos.emit({
      tarjetaId: v.tarjetaId,
      nombre: v.nombre.trim(),
      montoCentavos,
      frecuencia: v.frecuencia,
      proximoCobro: fechaLocalAISO(v.proximoCobro),
    });
  }

  protected cancelar(): void {
    this.cancelarEdicion.emit();
  }
}
