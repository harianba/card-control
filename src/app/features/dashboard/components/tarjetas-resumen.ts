import { ToggleSwitchModule } from 'primeng/toggleswitch';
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
  imports: [FormsModule, ButtonModule, ToggleSwitchModule, TagModule, FechaPresentacionPipe, InputNumber, Fieldset],
  templateUrl: './tarjetas-resumen.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetasResumen {
  readonly guardarVencimiento = output<{
    tarjetaId: string;
    periodoId: string;
    fechaCorte: string;
    fechaLimitePago: string;
  }>();

  protected readonly editandoVencimiento = signal<string | null>(null);
  protected readonly fechaVencimiento = signal('');
  protected guardarFecha(r: { tarjeta: { id: string }; periodo: { id: string; fechaCorte: string } }): void {
    this.guardarVencimiento.emit({
      tarjetaId: r.tarjeta.id,
      periodoId: r.periodo.id,
      fechaCorte: r.periodo.fechaCorte,
      fechaLimitePago: this.fechaVencimiento(),
    });
    this.editandoVencimiento.set(null);
  }

  readonly actualizarDatos = output<{ tarjetaId: string; nombre: string; banco: string; color: string }>();
  protected readonly editando = signal<string | null>(null);
  protected readonly nombreEditado = signal('');
  protected readonly bancoEditado = signal('');
  protected readonly colorEditado = signal('#2563eb');

  protected comenzarEdicion(tarjeta: { id: string; nombre: string; banco: string; color: string }): void {
    this.nombreEditado.set(tarjeta.nombre);
    this.bancoEditado.set(tarjeta.banco);
    this.colorEditado.set(tarjeta.color);
    this.editando.set(tarjeta.id);
  }

  protected guardarEdicion(tarjetaId: string): void {
    if (!this.nombreEditado().trim() || !this.bancoEditado().trim()) return;
    this.actualizarDatos.emit({
      tarjetaId,
      nombre: this.nombreEditado(),
      banco: this.bancoEditado(),
      color: this.colorEditado(),
    });
    this.editando.set(null);
  }

  readonly cambiarEstado = output<{ tarjetaId: string; activa: boolean }>();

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
