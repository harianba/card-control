import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

import {
  ESTADO_SUSCRIPCION,
  type EstadoSuscripcion,
  type Suscripcion,
  type TarjetaCredito,
} from '../../../core/models';

import { obtenerEstadoSuscripcion, puedeTransicionar } from '../domain/estado-suscripcion';
import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';

export interface CambioEstadoSolicitado {
  suscripcion: Suscripcion;
  nuevoEstado: EstadoSuscripcion;
}

@Component({
  selector: 'app-suscripciones-tabla',
  standalone: true,
  imports: [TableModule, ButtonModule, TagModule, FechaPresentacionPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-table
      [value]="suscripciones()"
      [paginator]="true"
      [rows]="10"
      [rowsPerPageOptions]="[10, 20, 50]"
      sortField="nombre"
      [sortOrder]="1"
      [tableStyle]="{ 'min-width': '52rem' }">
      <ng-template #header>
        <tr>
          <th pSortableColumn="nombre">Suscripción <p-sortIcon field="nombre" /></th>
          <th>Tarjeta</th>
          <th pSortableColumn="montoCentavos">Importe <p-sortIcon field="montoCentavos" /></th>
          <th>Frecuencia</th>
          <th pSortableColumn="proximoCobro">Próximo cobro <p-sortIcon field="proximoCobro" /></th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </ng-template>

      <ng-template #body let-s>
        <tr>
          <td>{{ s.nombre }}</td>
          <td>{{ nombreTarjeta(s.tarjetaId) }}</td>
          <td>{{ moneda(s.montoCentavos) }}</td>
          <td>{{ s.frecuencia }}</td>
          <td>{{ s.proximoCobro | fechaPresentacion: 'corta' }}</td>
          <td>
            <p-tag [value]="estado(s)" [severity]="severidad(s)" />
          </td>
          <td>
            @if (estado(s) !== estados.CANCELADA) {
              <p-button
                type="button"
                label="Editar"
                severity="secondary"
                [disabled]="guardando()"
                (onClick)="editar.emit(s)" />
            }

            @if (puedeCambiar(s, estados.ACTIVA)) {
              <p-button
                type="button"
                [label]="estado(s) === estados.PENDIENTE ? 'Activar' : 'Reactivar'"
                severity="success"
                [disabled]="guardando()"
                (onClick)="solicitarCambio(s, estados.ACTIVA)" />
            }

            @if (puedeCambiar(s, estados.SUSPENDIDA)) {
              <p-button
                type="button"
                label="Suspender"
                severity="warn"
                [disabled]="guardando()"
                (onClick)="solicitarCambio(s, estados.SUSPENDIDA)" />
            }

            @if (puedeCambiar(s, estados.CANCELADA)) {
              <p-button
                type="button"
                label="Cancelar"
                severity="danger"
                [disabled]="guardando()"
                (onClick)="solicitarCambio(s, estados.CANCELADA)" />
            }
          </td>
        </tr>
      </ng-template>

      <ng-template #emptymessage>
        <tr>
          <td colspan="7">No hay suscripciones registradas.</td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class SuscripcionesTabla {
  readonly suscripciones = input.required<Suscripcion[]>();
  readonly tarjetas = input.required<TarjetaCredito[]>();
  readonly guardando = input(false);

  readonly editar = output<Suscripcion>();
  readonly cambiarEstado = output<CambioEstadoSolicitado>();

  protected readonly estados = ESTADO_SUSCRIPCION;

  private readonly nombresTarjetas = computed(() => new Map(this.tarjetas().map(t => [t.id, t.nombre])));

  protected nombreTarjeta(id: string): string {
    return this.nombresTarjetas().get(id) ?? id;
  }

  protected estado(s: Suscripcion): EstadoSuscripcion {
    return obtenerEstadoSuscripcion(s);
  }

  protected puedeCambiar(s: Suscripcion, nuevoEstado: EstadoSuscripcion): boolean {
    return puedeTransicionar(this.estado(s), nuevoEstado);
  }

  protected severidad(s: Suscripcion): 'success' | 'info' | 'warn' | 'danger' {
    switch (this.estado(s)) {
      case ESTADO_SUSCRIPCION.ACTIVA:
        return 'success';
      case ESTADO_SUSCRIPCION.PENDIENTE:
        return 'info';
      case ESTADO_SUSCRIPCION.SUSPENDIDA:
        return 'warn';
      case ESTADO_SUSCRIPCION.CANCELADA:
        return 'danger';
    }
  }

  protected solicitarCambio(suscripcion: Suscripcion, nuevoEstado: EstadoSuscripcion): void {
    this.cambiarEstado.emit({ suscripcion, nuevoEstado });
  }

  protected moneda(centavos: number): string {
    return (centavos / 100).toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN',
    });
  }
}
