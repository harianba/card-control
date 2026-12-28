import type { SaldoInicial } from '../saldos-iniciales/domain/saldo-inicial.model';
import type { ConfiguracionCorte } from '../../core/models';
import {
  MensualidadMSI,
  Movimiento,
  PagoTarjeta,
  PlanMSI,
  TarjetaCredito,
  VencimientoPeriodo,
} from '../../core/models';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { TarjetasResumen } from './components/tarjetas-resumen';
import { ComprasTabla } from './components/compras-tabla';
import { MsiTabla } from './components/msi-tabla';

import { CompraForm, CompraFormulario } from './components/compra-form';

import { MovimientosService } from '../movimientos/services/movimientos.service';

import { TarjetaForm, TarjetaFormulario } from '../tarjetas/components/tarjeta-form';
import { TarjetasService } from '../tarjetas/services/tarjetas.service';

import { PagosService } from '../pagos/services/pagos.service';
import { DashboardQueryService } from './services/dashboard-query.service';
import { ConfirmacionesCobrosRepository } from '../../core/repositories/confirmaciones-cobros.repository';
import { ConfirmacionCobroPersistida } from '../suscripciones/domain/confirmacion-cobros';
import { formatoPeriodo } from '../../shared/utils/formato-periodo';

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
    CompraForm,
    TarjetaForm,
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
  private readonly tarjetasService = inject(TarjetasService);
  readonly tarjetasGuardadas = signal(0);
  private readonly movimientosService = inject(MovimientosService);
  readonly guardando = signal(false);
  readonly comprasGuardadas = signal(0);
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

  private mostrarPeriodoRegistrado(periodo: { anio: number; mes: number }, tipo: 'COMPRA' | 'MSI'): void {
    this.anio.set(periodo.anio);
    this.mes.set(periodo.mes);
    this.messages.add({
      severity: 'success',
      summary: tipo === 'COMPRA' ? 'Compra registrada' : 'Plan MSI registrado',
      detail: `Periodo de facturación: ${formatoPeriodo(periodo.anio, periodo.mes)}`,
      life: 4500,
    });
  }

  editarTarjeta(evento: { tarjetaId: string; nombre: string; banco: string; color: string }): void {
    void this.ejecutar(
      () => this.tarjetasService.actualizarDatos(evento.tarjetaId, evento),
      () => this.messages.add({ severity: 'success', summary: 'Tarjeta actualizada', life: 4000 }),
    );
  }

  configurarVencimiento(evento: {
    tarjetaId: string;
    periodoId: string;
    fechaCorte: string;
    fechaLimitePago: string;
  }): void {
    void this.ejecutar(
      () =>
        this.tarjetasService.configurarVencimiento(
          evento.tarjetaId,
          evento.periodoId,
          evento.fechaCorte,
          evento.fechaLimitePago,
        ),
      () => this.messages.add({ severity: 'success', summary: 'Fecha límite actualizada', life: 4000 }),
    );
  }

  cambiarEstadoTarjeta(evento: { tarjetaId: string; activa: boolean }): void {
    void this.ejecutar(
      () => this.tarjetasService.cambiarEstado(evento.tarjetaId, evento.activa),
      () =>
        this.messages.add({
          severity: 'success',
          summary: evento.activa ? 'Tarjeta reactivada' : 'Tarjeta desactivada',
          detail: 'El historial de movimientos se conserva.',
          life: 4000,
        }),
    );
  }

  registrarTarjeta(datos: TarjetaFormulario): void {
    void this.ejecutar(
      async () => {
        await this.tarjetasService.registrar(datos);
      },
      () => {
        this.tarjetasGuardadas.update(n => n + 1);
        this.messages.add({ severity: 'success', summary: 'Tarjeta registrada', detail: datos.nombre, life: 4000 });
      },
    );
  }

  registrarFormulario(datos: CompraFormulario): void {
    let periodoGuardado: { anio: number; mes: number } | undefined;
    void this.ejecutar(
      async () => {
        const resultado = await this.movimientosService.registrar(datos, this.tarjetas());
        periodoGuardado = { anio: resultado.anio, mes: resultado.mes };
      },
      () => {
        if (periodoGuardado) {
          this.mostrarPeriodoRegistrado(periodoGuardado, datos.tipo);
          this.comprasGuardadas.update(value => value + 1);
        }
      },
    );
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
