import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ColorPickerModule } from 'primeng/colorpicker';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { TarjetaCredito } from '../../../core/models';

export interface CambiosTarjeta {
  nombre: string;
  banco: string;
  color: string;
  activa: boolean;
}

@Component({
  selector: 'app-tarjeta-admin-form',
  imports: [ReactiveFormsModule, ButtonModule, ColorPickerModule, ToggleSwitchModule, FieldsetModule, InputTextModule],
  templateUrl: './tarjeta-admin-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaAdminForm {
  readonly tarjeta = input.required<TarjetaCredito>();
  readonly guardando = input(false);
  readonly guardados = input(0);
  readonly guardar = output<CambiosTarjeta>();
  private readonly fb = inject(FormBuilder);
  private ultimoGuardado = 0;
  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    banco: ['', [Validators.required, Validators.maxLength(80)]],
    color: ['2563eb', [Validators.required, Validators.pattern(/^[0-9a-fA-F]{6}$/)]],
    activa: [true],
  });

  constructor() {
    effect(() => {
      const tarjeta = this.tarjeta();
      this.form.reset({
        nombre: tarjeta.nombre,
        banco: tarjeta.banco,
        color: tarjeta.color.replace(/^#/, ''),
        activa: tarjeta.activa,
      });
      this.form.markAsPristine();
    });
    effect(() => {
      const confirmados = this.guardados();
      if (confirmados <= this.ultimoGuardado) return;
      this.ultimoGuardado = confirmados;
      this.form.markAsPristine();
      this.form.markAsUntouched();
    });
  }

  protected cancelar(): void {
    const tarjeta = this.tarjeta();
    this.form.reset({
      nombre: tarjeta.nombre,
      banco: tarjeta.banco,
      color: tarjeta.color.replace(/^#/, ''),
      activa: tarjeta.activa,
    });
    this.form.markAsPristine();
  }

  protected enviar(): void {
    if (this.guardando() || this.form.pristine) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const datos = this.form.getRawValue();
    if (!datos.nombre.trim() || !datos.banco.trim()) return;
    this.guardar.emit({ ...datos, nombre: datos.nombre.trim(), banco: datos.banco.trim(), color: `#${datos.color}` });
  }
}
