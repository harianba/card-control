import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import type { Movimiento, TarjetaCredito } from '../../../core/models';
import { formatoPeriodo } from '../../../shared/utils/formato-periodo';
import { totalMovimientos, type FiltrosMovimientos, type MovimientoFiltrado } from '../domain/filtrar-movimientos';
import { ORIGEN_MOVIMIENTO, type OrigenMovimiento } from '../domain/origen-movimiento';

interface ConfiguracionOrigen {
  etiqueta: string;
  severidad: 'secondary' | 'info' | 'success';
}

@Component({
  selector: 'app-movimientos-tabla',
  standalone: true,
  imports: [FormsModule, SelectModule, TableModule, TagModule, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './movimientos-tabla.html',
})
export class MovimientosTabla {
  readonly tarjetas = input.required<TarjetaCredito[]>();
  readonly movimientos = input.required<MovimientoFiltrado[]>();
  readonly movimientosDisponibles = input.required<Movimiento[]>();
  readonly filtros = input.required<FiltrosMovimientos>();

  readonly filtrosChange = output<FiltrosMovimientos>();

  protected readonly opcionesOrigen: {
    label: string;
    value: OrigenMovimiento | null;
  }[] = [
    { label: 'Todos', value: null },
    { label: 'Manual', value: ORIGEN_MOVIMIENTO.MANUAL },
    { label: 'Suscripción', value: ORIGEN_MOVIMIENTO.SUSCRIPCION },
    {
      label: 'Suscripción vinculada',
      value: ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA,
    },
  ];

  private readonly configuracionOrigen: Record<OrigenMovimiento, ConfiguracionOrigen> = {
    [ORIGEN_MOVIMIENTO.SUSCRIPCION]: {
      etiqueta: 'Suscripción',
      severidad: 'info',
    },
    [ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA]: {
      etiqueta: 'Vinculada',
      severidad: 'success',
    },
    [ORIGEN_MOVIMIENTO.MANUAL]: {
      etiqueta: 'Manual',
      severidad: 'secondary',
    },
  };

  protected readonly opcionesTarjetas = computed(() => [
    { label: 'Todas', value: null },
    ...this.tarjetas().map(t => ({
      label: t.nombre,
      value: t.id,
    })),
  ]);

  protected readonly opcionesPeriodos = computed(() => {
    const { tarjetaId } = this.filtros();

    const movimientos = this.movimientosDisponibles().filter(
      movimiento => tarjetaId === null || movimiento.tarjetaId === tarjetaId,
    );

    const periodos = [...new Set(movimientos.map(movimiento => movimiento.periodoId))].sort((a, b) =>
      b.localeCompare(a),
    );

    return [
      { label: 'Todos', value: null },
      ...periodos.map(id => {
        const movimiento = movimientos.find(m => m.periodoId === id);

        return {
          label: movimiento ? this.etiquetaPeriodo(id, movimiento.tarjetaId) : id,
          value: id,
        };
      }),
    ];
  });

  protected readonly total = computed(() => totalMovimientos(this.movimientos()));

  private readonly nombresTarjetas = computed(() => new Map(this.tarjetas().map(t => [t.id, t.nombre])));

  protected nombreTarjeta(id: string): string {
    return this.nombresTarjetas().get(id) ?? id;
  }

  protected actualizarFiltro(campo: keyof FiltrosMovimientos, valor: string | null): void {
    const filtros = {
      ...this.filtros(),
      [campo]: valor,
    };

    if (campo === 'tarjetaId') {
      filtros.periodoId = null;
    }

    this.filtrosChange.emit(filtros);
  }

  protected etiquetaOrigen(origen: OrigenMovimiento): string {
    return this.configuracionOrigen[origen]?.etiqueta ?? 'Manual';
  }

  protected severidadOrigen(origen: OrigenMovimiento): 'secondary' | 'info' | 'success' {
    return this.configuracionOrigen[origen]?.severidad ?? 'secondary';
  }

  protected etiquetaPeriodo(periodoId: string, tarjetaId: string): string {
    const tarjeta = this.tarjetas().find(t => t.id === tarjetaId);

    const prefijo = `${tarjetaId}-`;

    if (!periodoId.startsWith(prefijo)) {
      return periodoId;
    }

    const periodo = periodoId.slice(prefijo.length);

    const [anio, mes] = periodo.split('-').map(Number);

    if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
      return periodoId;
    }

    return `${tarjeta?.nombre ?? tarjetaId} · ${formatoPeriodo(anio, mes)}`;
  }
}
