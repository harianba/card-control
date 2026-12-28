import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import type { TarjetaCredito } from '../../core/models';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { formatoPeriodo } from '../../shared/utils/formato-periodo';
import { CompraForm, type CompraFormulario } from '../dashboard/components/compra-form';
import { MovimientosService } from './services/movimientos.service';

@Component({
  selector: 'app-movimientos-page',
  standalone: true,
  imports: [ToastModule, CompraForm],
  providers: [MessageService],
  template: `
    <p-toast />

    <main class="wrap">
      <h1>Compras</h1>

      @if (error()) {
        <p class="alert" role="alert">{{ error() }}</p>
      }

      <app-compra-form
        modo="COMPRA"
        [tarjetas]="tarjetas()"
        [guardando]="guardando()"
        [guardados]="comprasGuardadas()"
        (guardar)="registrar($event)" />
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientosPage {
  private readonly repository = inject(TarjetasRepository);
  private readonly movimientosService = inject(MovimientosService);
  private readonly messages = inject(MessageService);

  protected readonly tarjetas = signal<TarjetaCredito[]>([]);
  protected readonly guardando = signal(false);
  protected readonly comprasGuardadas = signal(0);
  protected readonly error = signal('');

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const datos = await this.repository.cargarTodo();
      this.tarjetas.set(datos.tarjetas);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No fue posible cargar las tarjetas.');
    }
  }

  protected async registrar(datos: CompraFormulario): Promise<void> {
    if (this.guardando()) return;

    this.guardando.set(true);
    this.error.set('');

    try {
      const resultado = await this.movimientosService.registrar(datos, this.tarjetas());

      this.comprasGuardadas.update(n => n + 1);

      this.messages.add({
        severity: 'success',
        summary: 'Compra registrada',
        detail: `Periodo de facturación: ${formatoPeriodo(resultado.anio, resultado.mes)}`,
        life: 4500,
      });
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : 'No fue posible registrar la compra.';

      this.error.set(mensaje);

      this.messages.add({
        severity: 'error',
        summary: 'No se pudo registrar la compra',
        detail: mensaje,
        life: 6000,
      });
    } finally {
      this.guardando.set(false);
    }
  }
}
