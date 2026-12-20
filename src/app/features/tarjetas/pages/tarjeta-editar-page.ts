import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetaCredito } from '../../../core/models';

@Component({
  selector: 'app-tarjeta-editar-page',
  imports: [RouterLink],
  template: `
    <main class="wrap">
      <section class="panel">
        <a routerLink="/">← Volver al resumen</a>
        <h1>Administración de tarjeta</h1>
        @if (cargando()) {
          <p>Cargando tarjeta...</p>
        } @else if (tarjeta(); as actual) {
          <h2>{{ actual.nombre }}</h2>
          <p>Banco: {{ actual.banco }}</p>
          <p>Estado: {{ actual.activa ? 'Activa' : 'Inactiva' }}</p>
          <p>Día de corte habitual: {{ actual.diaCorte }}</p>
          <p>Plazo estimado de pago: {{ actual.diasParaPago }} días</p>
          <p>La edición mediante formulario reactivo y ColorPicker se incorporará en la v0.3.4.3.</p>
        } @else {
          <p role="alert">No se encontró la tarjeta solicitada.</p>
        }
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaEditarPage {
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(TarjetasRepository);
  protected readonly tarjeta = signal<TarjetaCredito | null>(null);
  protected readonly cargando = signal(true);

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const id = this.route.snapshot.paramMap.get('id');
      const data = await this.repository.cargarTodo();
      this.tarjeta.set(data.tarjetas.find(t => t.id === id) ?? null);
    } finally {
      this.cargando.set(false);
    }
  }
}
