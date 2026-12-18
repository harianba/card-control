import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import {
  calcularSaldoPendiente,
  calcularSaldoPeriodo,
  centavos,
  crearPeriodo,
  determinarEstadoPago,
  generarMensualidades,
  periodoDeFecha,
} from '../../core/calculos';
import { db } from '../../core/database';
import { MensualidadMSI, Movimiento, PagoTarjeta, PlanMSI, TarjetaCredito } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule],
  templateUrl: './dashboard.html',
})
export class Dashboard {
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
  tarjetaId = '';
  establecimiento = '';
  monto: number | null = null;
  fecha = new Date().toLocaleDateString('en-CA');
  plazo = 3;
  importePago: number | null = null;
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
    this.tarjetas.set(await db.tarjetas.toArray());
    this.movimientos.set(await db.movimientos.toArray());
    this.mensualidades.set(await db.mensualidades.toArray());
    this.pagos.set(await db.pagos.toArray());
    this.planes.set(await db.planesMsi.toArray());
  }

  async ejecutar(fn: () => Promise<void>): Promise<void> {
    try {
      this.error.set('');
      await fn();
      await this.cargar();
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error al guardar');
    }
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
      await db.tarjetas.add({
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

  registrar(tipo: 'COMPRA' | 'MSI'): void {
    void this.ejecutar(async () => {
      const tarjeta = this.tarjetas().find(t => t.id === this.tarjetaId);

      if (
        !tarjeta ||
        !this.establecimiento.trim() ||
        this.monto === null ||
        this.monto <= 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(this.fecha)
      ) {
        throw new Error('Selecciona tarjeta, fecha, establecimiento y monto válido');
      }

      const p = periodoDeFecha(tarjeta.id, this.fecha, tarjeta.diaCorte, tarjeta.diasParaPago);

      if (tipo === 'COMPRA')
        await db.movimientos.add({
          id: crypto.randomUUID(),
          tarjetaId: tarjeta.id,
          periodoId: p.id,
          tipo: 'COMPRA',
          establecimiento: this.establecimiento.trim(),
          montoCentavos: centavos(this.monto),
          fecha: this.fecha,
        });
      else {
        if (!Number.isInteger(this.plazo) || this.plazo < 1 || this.plazo > 120) {
          throw new Error('Plazo MSI inválido');
        }

        const periodos = Array.from({ length: this.plazo }, (_, i) => {
          const d = new Date(Date.UTC(p.anio, p.mes - 1 + i, 1));

          return crearPeriodo(
            tarjeta.id,
            d.getUTCFullYear(),
            d.getUTCMonth() + 1,
            tarjeta.diaCorte,
            tarjeta.diasParaPago,
          );
        });
        const plan: PlanMSI = {
          id: crypto.randomUUID(),
          tarjetaId: tarjeta.id,
          establecimiento: this.establecimiento.trim(),
          montoCentavos: centavos(this.monto),
          numeroMeses: this.plazo,
          fechaCompra: this.fecha,
          primerPeriodoId: p.id,
        };

        await db.transaction('rw', db.planesMsi, db.mensualidades, async () => {
          await db.planesMsi.add(plan);
          await db.mensualidades.bulkAdd(generarMensualidades(plan, periodos));
        });
      }
      this.establecimiento = '';
      this.monto = null;
    });
  }

  pagar(periodoId: string, tarjetaId: string): void {
    void this.ejecutar(async () => {
      if (this.importePago === null || this.importePago <= 0) throw new Error('Indica un pago positivo');
      await db.pagos.add({
        id: crypto.randomUUID(),
        tarjetaId,
        periodoId,
        fecha: new Date().toLocaleDateString('en-CA'),
        montoCentavos: centavos(this.importePago!),
      });
      this.importePago = null;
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
