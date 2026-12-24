import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';

import type { Suscripcion, TarjetaCredito } from '../../../core/models';
import { resumirProyecciones, type HorizonteProyeccion } from '../domain/resumen-proyecciones';

@Component({
  selector: 'app-proximos-cobros',
  standalone: true,
  imports: [FormsModule, SelectModule, TableModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Proyección de próximos cobros">
      <h2>Proyección de próximos cobros</h2>

      <p>Estimación informativa. Los importes proyectados no modifican los saldos reales.</p>

      <label for="horizonte-cobros">Horizonte de proyección</label>

      <p-select
        inputId="horizonte-cobros"
        [options]="opciones"
        optionLabel="label"
        optionValue="value"
        [ngModel]="horizonte()"
        (ngModelChange)="horizonte.set($event)" />

      <p-table [value]="resumen()" sortField="proximoCobro" [sortOrder]="1" [tableStyle]="{ 'min-width': '45rem' }">
        <ng-template #header>
          <tr>
            <th>Suscripción</th>
            <th>Tarjeta</th>
            <th>Frecuencia</th>
            <th>Próximo cobro</th>
            <th>Cobros previstos</th>
            <th>Total proyectado</th>
          </tr>
        </ng-template>

        <ng-template #body let-r>
          <tr>
            <td>{{ r.nombre }}</td>
            <td>{{ nombreTarjeta(r.tarjetaId) }}</td>
            <td>{{ r.frecuencia }}</td>
            <td>{{ r.proximoCobro }}</td>
            <td>{{ r.cantidadCobros }}</td>
            <td>{{ dinero(r.totalCentavos) }}</td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6">No hay suscripciones activas.</td>
          </tr>
        </ng-template>
      </p-table>

      <p>
        <strong>Total proyectado: {{ dinero(total()) }}</strong>
      </p>
    </section>
  `,
})
export class ProximosCobros {
  readonly suscripciones = input.required<Suscripcion[]>();
  readonly tarjetas = input.required<TarjetaCredito[]>();

  protected readonly horizonte = signal<HorizonteProyeccion>(2);

  protected readonly opciones = [
    { label: '2 meses', value: 2 },
    { label: '6 meses', value: 6 },
    { label: '12 meses', value: 12 },
  ];

  private readonly nombresTarjetas = computed(() => new Map(this.tarjetas().map(t => [t.id, t.nombre])));

  protected readonly resumen = computed(() =>
    resumirProyecciones(this.suscripciones(), new Date().toLocaleDateString('en-CA'), this.horizonte()),
  );

  protected readonly total = computed(() => this.resumen().reduce((s, r) => s + r.totalCentavos, 0));

  protected nombreTarjeta(id: string): string {
    return this.nombresTarjetas().get(id) ?? id;
  }

  protected dinero(centavos: number): string {
    return (centavos / 100).toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN',
    });
  }
}
