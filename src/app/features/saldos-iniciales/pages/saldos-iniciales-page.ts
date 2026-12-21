import { conciliarSaldoConPagos, type TipoSaldoBancario } from '../domain/conciliacion-pagos';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { FieldsetModule } from 'primeng/fieldset';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetaCredito, Movimiento, MensualidadMSI, PagoTarjeta } from '../../../core/models';
import { crearPeriodoVigente } from '../../../core/cortes-vigentes';
import { centavos } from '../../../core/calculos';
import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';

@Component({
  selector: 'app-saldos-iniciales-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    SelectModule,
    InputNumberModule,
    FieldsetModule,
    ToastModule,
    FechaPresentacionPipe,
  ],
  providers: [MessageService],
  templateUrl: './saldos-iniciales-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaldosInicialesPage {
  private readonly fb = inject(FormBuilder);
  private readonly repo = inject(TarjetasRepository);
  private readonly messages = inject(MessageService);
  protected readonly tarjetas = signal<TarjetaCredito[]>([]);
  protected readonly movimientos = signal<Movimiento[]>([]);
  protected readonly mensualidades = signal<MensualidadMSI[]>([]);
  protected readonly pagos = signal<PagoTarjeta[]>([]);
  protected readonly tiposSaldo: { label: string; value: TipoSaldoBancario }[] = [
    { label: 'Saldo original del estado de cuenta', value: 'ESTADO_CUENTA_ORIGINAL' },
    { label: 'Saldo restante después de pagos', value: 'SALDO_RESTANTE' },
  ];

  protected readonly guardando = signal(false);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly registrados = signal(new Set<string>());
  protected readonly tarjetasConCortes = signal(new Set<string>());
  protected readonly meses = [
    { label: 'Enero', value: 1 },
    { label: 'Febrero', value: 2 },
    { label: 'Marzo', value: 3 },
    { label: 'Abril', value: 4 },
    { label: 'Mayo', value: 5 },
    { label: 'Junio', value: 6 },
    { label: 'Julio', value: 7 },
    { label: 'Agosto', value: 8 },
    { label: 'Septiembre', value: 9 },
    { label: 'Octubre', value: 10 },
    { label: 'Noviembre', value: 11 },
    { label: 'Diciembre', value: 12 },
  ];

  protected readonly form = this.fb.group({
    tarjetaId: this.fb.nonNullable.control('', Validators.required),
    anio: this.fb.nonNullable.control(new Date().getFullYear(), [
      Validators.required,
      Validators.min(2000),
      Validators.max(2100),
    ]),
    mes: this.fb.nonNullable.control(new Date().getMonth() + 1, Validators.required),
    saldoBanco: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    tipoSaldo: this.fb.nonNullable.control<TipoSaldoBancario>('ESTADO_CUENTA_ORIGINAL', Validators.required),
  });

  private readonly cambios = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  protected readonly periodo = computed(() => {
    const { tarjetaId, anio, mes } = this.cambios();
    const tarjeta = this.tarjetas().find(t => t.id === tarjetaId);
    if (!tarjeta || !anio || !mes) return null;
    // This page is intentionally limited to cards without programmed cut changes.
    // Do not assume the original closing day when there are versioned rules.
    return crearPeriodoVigente(tarjeta, anio, mes, []);
  });

  protected readonly cargos = computed(() => {
    const id = this.periodo()?.id;
    if (!id) return { compras: 0, msi: 0, otros: 0 };
    const movimientos = this.movimientos().filter(m => m.periodoId === id);
    return {
      compras: movimientos.filter(m => m.tipo === 'COMPRA').reduce((s, m) => s + m.montoCentavos, 0),
      msi: this.mensualidades()
        .filter(m => m.periodoId === id)
        .reduce((s, m) => s + m.montoCentavos, 0),
      otros: movimientos.filter(m => m.tipo !== 'COMPRA').reduce((s, m) => s + m.montoCentavos, 0),
    };
  });

  protected readonly pagosDelPeriodo = computed(() => {
    const periodo = this.periodo();
    if (!periodo) return [];
    return this.pagos().filter(p => p.periodoId === periodo.id && p.tarjetaId === periodo.tarjetaId);
  });

  protected readonly totalPagado = computed(() =>
    this.pagosDelPeriodo().reduce((total, pago) => total + pago.montoCentavos, 0),
  );

  protected readonly conciliacion = computed(() => {
    const saldo = this.cambios().saldoBanco;
    if (saldo === null || saldo === undefined || !Number.isFinite(saldo) || saldo < 0) return null;
    try {
      return conciliarSaldoConPagos({
        tipoSaldo: this.cambios().tipoSaldo ?? 'ESTADO_CUENTA_ORIGINAL',
        saldoBancoCentavos: centavos(saldo),
        comprasRegistradasCentavos: this.cargos().compras,
        cuotasMsiRegistradasCentavos: this.cargos().msi,
        otrosCargosRegistradosCentavos: this.cargos().otros,
        pagosAplicadosCentavos: this.totalPagado(),
      });
    } catch {
      return null;
    }
  });

  protected readonly ajuste = computed(() => this.conciliacion()?.ajusteInicialCentavos ?? null);
  protected readonly corteNoCompatible = computed(() => this.tarjetasConCortes().has(this.cambios().tarjetaId ?? ''));
  protected readonly yaRegistrado = computed(() => this.registrados().has(this.periodo()?.id ?? ''));
  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const data = await this.repo.cargarTodo();
      this.tarjetas.set(data.tarjetas);
      this.movimientos.set(data.movimientos);
      this.mensualidades.set(data.mensualidades);
      this.pagos.set(data.pagos);
      const reglas = await Promise.all(data.tarjetas.map(t => this.repo.obtenerConfiguracionesCorte(t.id)));
      this.tarjetasConCortes.set(new Set(data.tarjetas.filter((t, i) => reglas[i].length > 0).map(t => t.id)));
      const saldos = await Promise.all(data.tarjetas.map(t => this.repo.obtenerSaldosIniciales(t.id)));
      this.registrados.set(new Set(saldos.flat().map(s => s.periodoId)));
    } catch (e) {
      this.error.set(String(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected moneda(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  protected async guardar(): Promise<void> {
    this.form.markAllAsTouched();
    const p = this.periodo();
    const ajuste = this.ajuste();
    if (
      this.guardando() ||
      this.form.invalid ||
      !p ||
      ajuste === null ||
      this.yaRegistrado() ||
      this.corteNoCompatible()
    )
      return;
    this.guardando.set(true);
    try {
      await this.repo.guardarSaldoInicial({
        id: `${p.tarjetaId}:${p.id}`,
        tarjetaId: p.tarjetaId,
        periodoId: p.id,
        fechaRegistro: new Date().toLocaleDateString('en-CA'),
        montoCentavos: ajuste,
      });
      this.registrados.update(ids => new Set([...ids, p.id]));
      this.form.controls.saldoBanco.reset(null);
      this.messages.add({
        severity: 'success',
        summary: 'Saldo inicial registrado',
        detail: 'Ajuste guardado para el periodo seleccionado.',
      });
    } catch (e) {
      this.messages.add({ severity: 'error', summary: 'No se pudo guardar', detail: String(e) });
    } finally {
      this.guardando.set(false);
    }
  }
}
