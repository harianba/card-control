import { RouterLink } from '@angular/router';
import { TagModule } from 'primeng/tag';
import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RegistrarPago, TarjetaResumen } from './resumen.models';
import { InputNumber } from 'primeng/inputnumber';
import { Fieldset } from 'primeng/fieldset';

@Component({
  selector: 'app-tarjetas-resumen',
  imports: [FormsModule, ButtonModule, TagModule, FechaPresentacionPipe, InputNumber, Fieldset, RouterLink],
  templateUrl: './tarjetas-resumen.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetasResumen {
  readonly resumen = input.required<TarjetaResumen[]>();
  readonly pago = output<RegistrarPago>();
  protected readonly montos = signal<Record<string, number | null>>({});

  protected actualizarMonto(id: string, monto: number | null): void {
    this.montos.update(actual => ({ ...actual, [id]: monto }));
  }

  protected registrar(periodoId: string, tarjetaId: string): void {
    const monto = this.montos()[periodoId];
    if (monto === null || monto === undefined || !Number.isFinite(monto) || monto <= 0) return;
    this.pago.emit({ periodoId, tarjetaId, monto });
    this.montos.update(actual => ({ ...actual, [periodoId]: null }));
  }

  protected dinero(centavos: number): string {
    return (centavos / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
