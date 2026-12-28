import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import type { ConfiguracionCorte } from '../../core/models';
import {
  MensualidadMSI,
  Movimiento,
  PagoTarjeta,
  PlanMSI,
  TarjetaCredito,
  VencimientoPeriodo,
} from '../../core/models';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import type { SaldoInicial } from '../saldos-iniciales/domain/saldo-inicial.model';
import { ComprasTabla } from './components/compras-tabla';
import { MsiTabla } from './components/msi-tabla';
import { TarjetasResumen } from './components/tarjetas-resumen';

import { ConfirmacionesCobrosRepository } from '../../core/repositories/confirmaciones-cobros.repository';
import { PagosService } from '../pagos/services/pagos.service';
import { ConfirmacionCobroPersistida } from '../suscripciones/domain/confirmacion-cobros';
import { DashboardQueryService } from './services/dashboard-query.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  providers: [MessageService],
  imports: [
    ToastModule,
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    TarjetasResumen,
    ComprasTabla,
    MsiTabla,
  ],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  readonly saldosIniciales = signal<SaldoInicial[]>([]);
  readonly configuracionesCorte = signal<ConfiguracionCorte[]>([]);
  readonly vencimientos = signal<VencimientoPeriodo[]>([]);
  private readonly dashboardQuery = inject(DashboardQueryService);
  private readonly pagosService = inject(PagosService);
  readonly guardando = signal(false);
  private readonly messages = inject(MessageService);
  private readonly repository = inject(TarjetasRepository);
  private readonly confirmacionesRepository = inject(ConfirmacionesCobrosRepository);

  readonly confirmacionesCobro = signal<ConfirmacionCobroPersistida[]>([]);
  tarjetas = signal<TarjetaCredito[]>([]);
  movimientos = signal<Movimiento[]>([]);
  mensualidades = signal<MensualidadMSI[]>([]);
  pagos = signal<PagoTarjeta[]>([]);
  planes = signal<PlanMSI[]>([]);
  anio = signal(new Date().getFullYear());
  mes = signal(new Date().getMonth() + 1);
  meses = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ];

  error = signal('');
  readonly resumen = computed(() =>
    this.dashboardQuery.calcularResumen(
      this.tarjetas(),
      this.movimientos(),
      this.mensualidades(),
      this.pagos(),
      this.anio(),
      this.mes(),
      new Date().toLocaleDateString('en-CA'),
      this.vencimientos(),
      this.configuracionesCorte(),
      this.saldosIniciales(),
    ),
  );

  readonly total = computed(() => this.resumen().reduce((s, r) => s + r.pendiente, 0));

  constructor() {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    const data = await this.repository.cargarTodo();
    const saldos = await Promise.all(data.tarjetas.map(t => this.repository.obtenerSaldosIniciales(t.id)));
    this.saldosIniciales.set(saldos.flat());
    this.vencimientos.set(await this.repository.obtenerVencimientos());
    const reglas = await Promise.all(data.tarjetas.map(t => this.repository.obtenerConfiguracionesCorte(t.id)));
    this.configuracionesCorte.set(reglas.flat());
    this.tarjetas.set(data.tarjetas);
    this.movimientos.set(data.movimientos);
    this.mensualidades.set(data.mensualidades);
    this.pagos.set(data.pagos);
    this.planes.set(data.planes);
    this.confirmacionesCobro.set(await this.confirmacionesRepository.obtenerTodasConfirmaciones());
  }

  async ejecutar(fn: () => Promise<void>, onSuccess?: () => void): Promise<void> {
    if (this.guardando()) return;
    this.guardando.set(true);
    try {
      this.error.set('');
      await fn();
      await this.cargar();
      onSuccess?.();
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error al guardar');
      this.messages.add({ severity: 'error', summary: 'No se pudo guardar', detail: this.error(), life: 6000 });
    } finally {
      this.guardando.set(false);
    }
  }

  pagar(periodoId: string, tarjetaId: string, monto: number): void {
    void this.ejecutar(
      async () => {
        await this.pagosService.registrar({ periodoId, tarjetaId, monto });
      },
      () => {
        this.messages.add({
          severity: 'success',
          summary: 'Pago registrado',
          detail: 'El saldo del periodo se actualizo correctamente.',
          life: 4000,
        });
      },
    );
  }

  cambiarMes(m: number): void {
    this.mes.set(m);
  }

  cambiarAnio(delta: number): void {
    this.anio.update(v => v + delta);
  }

  dinero(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
