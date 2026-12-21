import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import type { Suscripcion, TarjetaCredito } from '../../../core/models';
import { proyectarSuscripcion } from '../domain/proyeccion-suscripciones';

@Component({
  selector: 'app-proximos-cobros',
  standalone: true,
  imports: [FormsModule, SelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Proximos cobros programados">
      <h2>Próximos cobros programados</h2>
      <p>Proyección informativa. No registra compras ni modifica saldos.</p>
      <label for="horizonte-cobros">Cobros por suscripción</label>
      <p-select
        inputId="horizonte-cobros"
        [options]="opciones"
        optionLabel="label"
        optionValue="value"
        [ngModel]="cantidad()"
        (ngModelChange)="cantidad.set($event)" />
      @for (c of cobros(); track c.suscripcionId + ':' + c.fecha) {
        <p>{{ c.fecha }} · {{ c.nombre }} · {{ c.tarjeta }} · {{ dinero(c.montoCentavos) }}</p>
      } @empty {
        <p>No hay cobros proyectados.</p>
      }
      <p>
        <strong>Total proyectado: {{ dinero(total()) }}</strong>
      </p>
    </section>
  `,
})
export class ProximosCobros {
  readonly suscripciones = input.required<Suscripcion[]>();
  readonly tarjetas = input.required<TarjetaCredito[]>();
  protected readonly cantidad = signal(3);
  protected readonly opciones = [
    { label: '3 cobros', value: 3 },
    { label: '6 cobros', value: 6 },
    { label: '12 cobros', value: 12 },
  ];

  protected readonly cobros = computed(() => {
    const nombres = new Map(this.tarjetas().map(t => [t.id, t.nombre]));
    return this.suscripciones()
      .flatMap(s =>
        proyectarSuscripcion(s, this.cantidad()).map(c => ({
          ...c,
          nombre: s.nombre,
          tarjeta: nombres.get(s.tarjetaId) ?? s.tarjetaId,
        })),
      )
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  });

  protected readonly total = computed(() => this.cobros().reduce((n, c) => n + c.montoCentavos, 0));
  protected dinero(n: number): string {
    return (n / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
