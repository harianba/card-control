import { ChangeDetectionStrategy, Component, input, output, inject, effect } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TarjetaCredito } from '../../../core/models';

export interface CompraFormulario {
  tipo: 'COMPRA' | 'MSI';
  tarjetaId: string;
  establecimiento: string;
  fecha: string;
  monto: number;
  plazo: number;
}

@Component({
  selector: 'app-compra-form',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule],
  templateUrl: './compra-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompraForm {
  readonly tarjetas = input.required<TarjetaCredito[]>();
  readonly guardar = output<CompraFormulario>();
  readonly guardando = input(false);
  readonly guardados = input(0);
  readonly modo = input<'COMPRA' | 'MSI' | 'AMBOS'>('AMBOS');
  private ultimoGuardado = 0;
  private readonly fb = inject(FormBuilder);
  protected readonly form = this.fb.nonNullable.group({
    tarjetaId: ['', Validators.required],
    establecimiento: ['', [Validators.required, Validators.maxLength(120)]],
    fecha: [new Date().toLocaleDateString('en-CA'), [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    monto: [0, [Validators.required, Validators.min(0.01)]],
    plazo: [3, [Validators.required, Validators.min(1), Validators.max(120), Validators.pattern(/^\d+$/)]],
  });

  constructor() {
    effect(() => {
      const confirmados = this.guardados();

      if (confirmados <= this.ultimoGuardado) return;

      this.ultimoGuardado = confirmados;

      this.form.reset({
        tarjetaId: '',
        establecimiento: '',
        fecha: '',
        monto: 0,
        plazo: 3,
      });

      this.form.markAsPristine();
      this.form.markAsUntouched();
    });
  }

  protected mostrarError(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected enviar(tipo: 'COMPRA' | 'MSI'): void {
    if (this.guardando()) return;

    if (this.modo() !== 'AMBOS' && this.modo() !== tipo) return;

    this.form.markAllAsTouched();

    const { tarjetaId, establecimiento, fecha, monto, plazo } = this.form.getRawValue();

    if (
      this.form.controls.tarjetaId.invalid ||
      this.form.controls.establecimiento.invalid ||
      this.form.controls.fecha.invalid ||
      this.form.controls.monto.invalid ||
      (tipo === 'MSI' && (this.form.controls.plazo.invalid || !Number.isInteger(plazo))) ||
      !Number.isFinite(monto) ||
      !establecimiento.trim() ||
      !this.tarjetas().some(t => t.id === tarjetaId && t.activa)
    ) {
      return;
    }

    this.guardar.emit({
      tipo,
      tarjetaId,
      establecimiento: establecimiento.trim(),
      fecha,
      monto,
      plazo,
    });
  }
}
