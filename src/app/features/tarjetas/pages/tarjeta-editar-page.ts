import { ProgramacionCorte, ProgramarCorte } from '../components/programar-corte';
import type { ConfiguracionCorte } from '../../../core/models';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetaCredito } from '../../../core/models';
import { TarjetasService } from '../services/tarjetas.service';
import { CambiosTarjeta, TarjetaAdminForm } from '../components/tarjeta-admin-form';

@Component({
  selector: 'app-tarjeta-editar-page',
  imports: [RouterLink, ToastModule, TarjetaAdminForm, ProgramarCorte],
  providers: [MessageService],
  template: `
    <p-toast />
    <main class="wrap">
      <section class="panel">
        <a routerLink="/">← Volver al resumen</a>
        <h1>Administración de tarjeta</h1>
        @if (cargando()) {
          <p>Cargando tarjeta...</p>
        } @else if (tarjeta(); as actual) {
          <h2>{{ actual.nombre }}</h2>
          <app-tarjeta-admin-form
            [tarjeta]="actual"
            [guardando]="guardando()"
            [guardados]="guardados()"
            (guardar)="guardar($event)" />

          <app-programar-corte
            [tarjeta]="actual"
            [configuraciones]="configuracionesCorte()"
            [guardando]="guardando()"
            (guardar)="programarCorte($event)" />
        } @else {
          <p role="alert">No se encontró la tarjeta solicitada.</p>
        }
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaEditarPage {
  protected readonly configuracionesCorte = signal<ConfiguracionCorte[]>([]);
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(TarjetasRepository);
  private readonly service = inject(TarjetasService);
  private readonly messages = inject(MessageService);
  protected readonly tarjeta = signal<TarjetaCredito | null>(null);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly guardados = signal(0);
  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const id = this.route.snapshot.paramMap.get('id');
      const data = await this.repository.cargarTodo();
      this.tarjeta.set(data.tarjetas.find(t => t.id === id) ?? null);
      this.configuracionesCorte.set(id ? await this.repository.obtenerConfiguracionesCorte(id) : []);
    } catch (error) {
      this.messages.add({ severity: 'error', summary: 'Error al cargar', detail: String(error) });
    } finally {
      this.cargando.set(false);
    }
  }

  protected async programarCorte(datos: ProgramacionCorte): Promise<void> {
    if (this.guardando()) return;
    this.guardando.set(true);
    try {
      await this.service.programarCorte(datos.tarjetaId, datos.desdePeriodo, datos.diaCorte);
      this.configuracionesCorte.set(await this.repository.obtenerConfiguracionesCorte(datos.tarjetaId));
      this.messages.add({ severity: 'success', summary: 'Cambio de corte programado' });
    } catch (error) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo programar el corte',
        detail: String(error),
        life: 7000,
      });
    } finally {
      this.guardando.set(false);
    }
  }

  protected async guardar(datos: CambiosTarjeta): Promise<void> {
    const actual = this.tarjeta();
    if (!actual || this.guardando()) return;
    this.guardando.set(true);
    try {
      await this.service.guardarAdministracion(actual.id, datos);
      await this.cargar();
      this.guardados.update(n => n + 1);
      this.messages.add({ severity: 'success', summary: 'Tarjeta actualizada' });
    } catch (error) {
      this.messages.add({ severity: 'error', summary: 'No se pudo guardar', detail: String(error) });
    } finally {
      this.guardando.set(false);
    }
  }
}
