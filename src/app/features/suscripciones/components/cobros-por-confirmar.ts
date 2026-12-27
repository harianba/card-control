import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import type { CobroPendiente } from '../domain/ocurrencias-pendientes';
import type { Suscripcion, TarjetaCredito } from '../../../core/models';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-cobros-por-confirmar',
  standalone: true,
  imports: [TableModule, TagModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Cobros por confirmar">
      <h2>Cobros por confirmar</h2>

      <p>Cobros programados cuya fecha ya llegó. No se incorporan al saldo real hasta su confirmación.</p>

      <p-table
        [value]="cobros()"
        sortField="fechaProgramada"
        [sortOrder]="1"
        [paginator]="true"
        [rows]="10"
        [tableStyle]="{ 'min-width': '42rem' }">
        <ng-template #header>
          <tr>
            <th>Fecha programada</th>
            <th>Suscripción</th>
            <th>Tarjeta</th>
            <th>Importe</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </ng-template>

        <ng-template #body let-c>
          <tr>
            <td>{{ c.fechaProgramada }}</td>
            <td>{{ nombreSuscripcion(c.suscripcionId) }}</td>
            <td>{{ nombreTarjeta(c.suscripcionId) }}</td>
            <td>{{ moneda(c.montoCentavos) }}</td>
            <td>
              <p-tag value="Pendiente" severity="warn" />
            </td>
            <td>
              <p-button
                type="button"
                label="Confirmar cobro"
                [loading]="procesandoId() === c.ocurrenciaId"
                [disabled]="procesandoId() !== null"
                (onClick)="confirmar.emit(c)" />
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6">No hay cobros pendientes por confirmar.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>
  `,
})
export class CobrosPorConfirmar {
  readonly cobros = input.required<CobroPendiente[]>();
  readonly suscripciones = input.required<Suscripcion[]>();
  readonly tarjetas = input.required<TarjetaCredito[]>();
  readonly procesandoId = input<string | null>(null);
  readonly confirmar = output<CobroPendiente>();

  protected nombreSuscripcion(id: string): string {
    return this.suscripciones().find(s => s.id === id)?.nombre ?? id;
  }

  protected nombreTarjeta(suscripcionId: string): string {
    const suscripcion = this.suscripciones().find(s => s.id === suscripcionId);

    if (!suscripcion) return suscripcionId;

    return this.tarjetas().find(t => t.id === suscripcion.tarjetaId)?.nombre ?? suscripcion.tarjetaId;
  }

  protected moneda(centavos: number): string {
    return (centavos / 100).toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN',
    });
  }
}
