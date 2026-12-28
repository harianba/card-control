import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import type { TarjetaCredito } from '../../core/models';
import { TarjetasRepository } from '../../core/repositories/tarjetas.repository';
import { TarjetaForm, type TarjetaFormulario } from './components/tarjeta-form';
import { TarjetasService } from './services/tarjetas.service';

@Component({
  selector: 'app-tarjetas-page',
  standalone: true,
  imports: [RouterLink, ToastModule, ButtonModule, TagModule, TarjetaForm],
  providers: [MessageService],
  template: `
    <p-toast />

    <main class="wrap">
      <h1>Mis tarjetas</h1>

      <p>Registra y administra tus tarjetas de crédito.</p>

      @if (error()) {
        <p class="alert" role="alert">{{ error() }}</p>
      }

      <app-tarjeta-form [guardando]="guardando()" [guardados]="tarjetasGuardadas()" (guardar)="registrar($event)" />

      <section class="panel">
        <h2>Tarjetas registradas</h2>

        <div class="cards">
          @for (tarjeta of tarjetas(); track tarjeta.id) {
            <article class="card cc-card" [style.border-left-color]="tarjeta.color">
              <div class="cc-card-header">
                <div>
                  <h3>{{ tarjeta.nombre }}</h3>
                  <p>{{ tarjeta.banco }}</p>
                </div>

                <p-tag
                  [value]="tarjeta.activa ? 'Activa' : 'Inactiva'"
                  [severity]="tarjeta.activa ? 'success' : 'secondary'" />
              </div>

              <p>
                <strong>Día de corte:</strong>
                {{ tarjeta.diaCorte }}
              </p>

              <p>
                <strong>Días para pago:</strong>
                {{ tarjeta.diasParaPago }}
              </p>

              <p-button
                type="button"
                label="Administrar"
                icon="pi pi-cog"
                [routerLink]="['/tarjetas', tarjeta.id, 'editar']" />
            </article>
          } @empty {
            <p>No hay tarjetas registradas.</p>
          }
        </div>
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetasPage {
  private readonly repository = inject(TarjetasRepository);
  private readonly tarjetasService = inject(TarjetasService);
  private readonly messages = inject(MessageService);

  protected readonly tarjetas = signal<TarjetaCredito[]>([]);
  protected readonly guardando = signal(false);
  protected readonly tarjetasGuardadas = signal(0);
  protected readonly error = signal('');

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const datos = await this.repository.cargarTodo();

      this.tarjetas.set(datos.tarjetas);
      this.error.set('');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No fue posible cargar las tarjetas.');
    }
  }

  protected async registrar(datos: TarjetaFormulario): Promise<void> {
    if (this.guardando()) return;

    this.guardando.set(true);
    this.error.set('');

    try {
      await this.tarjetasService.registrar(datos);

      await this.cargar();

      this.tarjetasGuardadas.update(n => n + 1);

      this.messages.add({
        severity: 'success',
        summary: 'Tarjeta registrada',
        detail: datos.nombre,
        life: 4000,
      });
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : 'No fue posible registrar la tarjeta.';

      this.error.set(mensaje);

      this.messages.add({
        severity: 'error',
        summary: 'No se pudo registrar la tarjeta',
        detail: mensaje,
        life: 6000,
      });
    } finally {
      this.guardando.set(false);
    }
  }
}
