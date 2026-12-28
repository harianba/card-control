import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import type { Movimiento, TarjetaCredito } from '../../core/models';
import { ConfirmacionesCobrosRepository } from '../../core/repositories/confirmaciones-cobros.repository';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { formatoPeriodo } from '../../shared/utils/formato-periodo';
import { CompraForm, type CompraFormulario } from '../dashboard/components/compra-form';
import { ConfirmacionCobroPersistida } from '../suscripciones/domain/confirmacion-cobros';
import { MovimientosTabla } from './components/movimientos-tabla';
import { filtrarMovimientos, FiltrosMovimientos } from './domain/filtrar-movimientos';
import { MovimientosService } from './services/movimientos.service';

@Component({
  selector: 'app-movimientos-page',
  standalone: true,
  imports: [ToastModule, CompraForm, MovimientosTabla],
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

      <app-movimientos-tabla
        [tarjetas]="tarjetas()"
        [movimientos]="movimientosFiltrados()"
        [movimientosDisponibles]="movimientos()"
        [filtros]="filtros()"
        (filtrosChange)="actualizarFiltros($event)" />
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientosPage {
  private readonly repository = inject(TarjetasRepository);
  private readonly movimientosService = inject(MovimientosService);
  private readonly messages = inject(MessageService);
  private readonly confirmacionesRepository = inject(ConfirmacionesCobrosRepository);

  protected readonly tarjetas = signal<TarjetaCredito[]>([]);
  protected readonly guardando = signal(false);
  protected readonly comprasGuardadas = signal(0);
  protected readonly error = signal('');
  protected readonly movimientos = signal<Movimiento[]>([]);
  protected readonly confirmaciones = signal<ConfirmacionCobroPersistida[]>([]);
  protected readonly filtros = signal<FiltrosMovimientos>({
    tarjetaId: null,
    periodoId: null,
    origen: null,
  });

  protected readonly movimientosFiltrados = computed(() =>
    filtrarMovimientos(this.movimientos(), this.confirmaciones(), this.filtros()),
  );

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const [datos, confirmaciones] = await Promise.all([
        this.repository.cargarTodo(),
        this.confirmacionesRepository.obtenerTodasConfirmaciones(),
      ]);

      this.tarjetas.set(datos.tarjetas);
      this.movimientos.set(datos.movimientos);
      this.confirmaciones.set(confirmaciones);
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
      await this.cargar();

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

  protected actualizarFiltros(filtros: FiltrosMovimientos): void {
    this.filtros.set(filtros);
  }
}
