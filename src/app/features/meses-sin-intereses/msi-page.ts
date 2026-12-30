import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { periodoDeFechaVigente } from '../../core/cortes-vigentes';
import type { ConfiguracionCorte, MensualidadMSI, PlanMSI, TarjetaCredito } from '../../core/models';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { formatoPeriodo } from '../../shared/utils/formato-periodo';
import { CompraForm, type CompraFormulario } from '../dashboard/components/compra-form';
import { MovimientosService } from '../movimientos/services/movimientos.service';
import { PlanesMsiTabla } from './components/planes-msi-tabla';
import { resumirPlanMSI, type ResumenPlanMSI } from './domain/resumen-planes-msi';

@Component({
  selector: 'app-msi-page',
  standalone: true,
  imports: [ToastModule, CompraForm, PlanesMsiTabla],
  providers: [MessageService],
  template: `
    <p-toast />

    <main class="wrap">
      <h1>Meses sin intereses</h1>

      <p>Registra compras a meses sin intereses y consulta sus mensualidades programadas.</p>

      @if (error()) {
        <p class="alert" role="alert">{{ error() }}</p>
      }

      <app-compra-form
        modo="MSI"
        [tarjetas]="tarjetas()"
        [guardando]="guardando()"
        [guardados]="planesGuardados()"
        (guardar)="registrar($event)" />

      <app-planes-msi-tabla [tarjetas]="tarjetas()" [planes]="resumenesPlanes()" />
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MsiPage {
  private readonly repository = inject(TarjetasRepository);

  private readonly movimientosService = inject(MovimientosService);

  private readonly messages = inject(MessageService);

  protected readonly tarjetas = signal<TarjetaCredito[]>([]);

  protected readonly planes = signal<PlanMSI[]>([]);

  protected readonly mensualidades = signal<MensualidadMSI[]>([]);

  protected readonly configuracionesCorte = signal<ConfiguracionCorte[]>([]);

  protected readonly guardando = signal(false);

  protected readonly planesGuardados = signal(0);

  protected readonly error = signal('');

  protected readonly resumenesPlanes = computed<ResumenPlanMSI[]>(() => {
    const tarjetasPorId = new Map(this.tarjetas().map(tarjeta => [tarjeta.id, tarjeta]));

    const hoy = new Date().toLocaleDateString('en-CA');

    return this.planes().map(plan => {
      const tarjeta = tarjetasPorId.get(plan.tarjetaId);

      if (!tarjeta) {
        throw new Error(`No existe la tarjeta asociada al plan ${plan.id}.`);
      }

      const reglas = this.configuracionesCorte().filter(regla => regla.tarjetaId === tarjeta.id);

      const periodoReferencia = periodoDeFechaVigente(tarjeta, hoy, reglas);

      return resumirPlanMSI(plan, this.mensualidades(), periodoReferencia.id);
    });
  });

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const datos = await this.repository.cargarTodo();

      const configuraciones = await Promise.all(
        datos.tarjetas.map(tarjeta => this.repository.obtenerConfiguracionesCorte(tarjeta.id)),
      );

      this.tarjetas.set(datos.tarjetas);
      this.mensualidades.set(datos.mensualidades);
      this.configuracionesCorte.set(configuraciones.flat());

      this.planes.set(datos.planes);

      this.error.set('');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No fue posible cargar los planes MSI.');
    }
  }

  protected async registrar(datos: CompraFormulario): Promise<void> {
    if (this.guardando()) return;

    this.guardando.set(true);
    this.error.set('');

    try {
      const resultado = await this.movimientosService.registrar(datos, this.tarjetas());

      await this.cargar();

      this.planesGuardados.update(n => n + 1);

      this.messages.add({
        severity: 'success',
        summary: 'Plan MSI registrado',
        detail: `Primer periodo: ${formatoPeriodo(resultado.anio, resultado.mes)}`,
        life: 4500,
      });
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : 'No fue posible registrar el plan MSI.';

      this.error.set(mensaje);

      this.messages.add({
        severity: 'error',
        summary: 'No se pudo registrar el plan MSI',
        detail: mensaje,
        life: 6000,
      });
    } finally {
      this.guardando.set(false);
    }
  }
}
