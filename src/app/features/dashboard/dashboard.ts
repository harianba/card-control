import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import {
  calcularSaldoPendiente,
  calcularSaldoPeriodo,
  centavos,
  crearPeriodo,
  determinarEstadoPago,
} from '../../core/calculos';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { TarjetasResumen } from './components/tarjetas-resumen';
import { ComprasTabla } from './components/compras-tabla';
import { MsiTabla } from './components/msi-tabla';
import { MensualidadMSI, Movimiento, PagoTarjeta, PlanMSI, TarjetaCredito } from '../../core/models';

import { CompraForm, CompraFormulario } from './components/compra-form';

import { MovimientosService } from '../movimientos/services/movimientos.service';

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
  ],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly movimientosService = inject(MovimientosService);
  readonly guardando = signal(false);
  readonly comprasGuardadas = signal(0);
  private readonly messages = inject(MessageService);
  private readonly repository = inject(TarjetasRepository);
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

  nombre = '';
  banco = '';
  color = '#2563eb';
  diaCorte = 15;
  diasParaPago = 20;
  error = signal('');
  resumen = computed(() =>
    this.tarjetas().map(t => {
      const p = crearPeriodo(t.id, this.anio(), this.mes(), t.diaCorte, t.diasParaPago);
      const saldo = calcularSaldoPeriodo(p.id, this.movimientos(), this.mensualidades());
      const pagado = this.pagos()
        .filter(x => x.periodoId === p.id)
        .reduce((s, x) => s + x.montoCentavos, 0);

      return {
        tarjeta: t,
        periodo: p,
        saldo,
        pagado,
        pendiente: calcularSaldoPendiente(p.id, saldo, this.pagos()),
        estado: determinarEstadoPago(saldo, pagado, p.fechaLimitePago, new Date().toLocaleDateString('en-CA')),
      };
    }),
  );

  total = computed(() => this.resumen().reduce((s, r) => s + r.pendiente, 0));

  constructor() {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    const data = await this.repository.cargarTodo();
    this.tarjetas.set(data.tarjetas);
    this.movimientos.set(data.movimientos);
    this.mensualidades.set(data.mensualidades);
    this.pagos.set(data.pagos);
    this.planes.set(data.planes);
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
    const mes = this.meses[periodo.mes - 1];
    this.messages.add({
      severity: 'success',
      summary: tipo === 'COMPRA' ? 'Compra registrada' : 'Plan MSI registrado',
      detail: `Periodo de facturación: ${mes} ${periodo.anio}`,
      life: 4500,
    });
  }

  agregarTarjeta(): void {
    void this.ejecutar(async () => {
      if (
        !this.nombre.trim() ||
        !Number.isInteger(this.diaCorte) ||
        this.diaCorte < 1 ||
        this.diaCorte > 31 ||
        !Number.isInteger(this.diasParaPago) ||
        this.diasParaPago < 0
      ) {
        throw new Error('Revisa los datos de la tarjeta');
      }
      await this.repository.guardarTarjeta({
        id: crypto.randomUUID(),
        nombre: this.nombre.trim(),
        banco: this.banco.trim(),
        color: this.color,
        diaCorte: this.diaCorte,
        diasParaPago: this.diasParaPago,
        activa: true,
      });
      this.nombre = '';
      this.banco = '';
    });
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
    void this.ejecutar(async () => {
      if (!Number.isFinite(monto) || monto <= 0) throw new Error('Indica un pago positivo');
      await this.repository.guardarPago({
        id: crypto.randomUUID(),
        tarjetaId,
        periodoId,
        fecha: new Date().toLocaleDateString('en-CA'),
        montoCentavos: centavos(monto),
      });
    });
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

  comprasPeriodo(id: string): Movimiento[] {
    return this.movimientos().filter(x => x.periodoId === id);
  }

  cuotasPeriodo(id: string): (MensualidadMSI & { plan?: PlanMSI })[] {
    return this.mensualidades()
      .filter(x => x.periodoId === id)
      .map(c => ({ ...c, plan: this.planes().find(p => p.id === c.planId) }));
  }
}
