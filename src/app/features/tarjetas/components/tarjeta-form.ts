import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

export interface TarjetaFormulario {
  nombre: string;
  banco: string;
  color: string;
  diaCorte: number;
  diasParaPago: number;
}

@Component({
  selector: 'app-tarjeta-form',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule],
  templateUrl: './tarjeta-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaForm {
  readonly guardar = output<TarjetaFormulario>();
  readonly guardando = input(false);
  readonly guardados = input(0);
  private readonly fb = inject(FormBuilder);
  private ultimoGuardado = 0;
  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    banco: ['', [Validators.required, Validators.maxLength(80)]],
    color: ['#2563eb', Validators.required],
    diaCorte: [15, [Validators.required, Validators.min(1), Validators.max(31), Validators.pattern(/^\d+$/)]],
    diasParaPago: [20, [Validators.required, Validators.min(0), Validators.max(90), Validators.pattern(/^\d+$/)]],
  });

  constructor() {
    effect(() => {
      const n = this.guardados();
      if (n <= this.ultimoGuardado) return;
      this.ultimoGuardado = n;
      this.form.reset({ nombre: '', banco: '', color: '#2563eb', diaCorte: 15, diasParaPago: 20 });
      this.form.markAsPristine();
      this.form.markAsUntouched();
    });
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected enviar(): void {
    if (this.guardando()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const datos = this.form.getRawValue();
    if (
      !datos.nombre.trim() ||
      !datos.banco.trim() ||
      !Number.isInteger(datos.diaCorte) ||
      !Number.isInteger(datos.diasParaPago)
    )
      return;
    this.guardar.emit({ ...datos, nombre: datos.nombre.trim(), banco: datos.banco.trim() });
  }
}
