import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MensualidadMSI, PlanMSI } from '../../../core/models';
import { TarjetaResumen } from './resumen.models';
import { obtenerMensualidadesVisibles } from '../domain/movimientos-visibles';

@Component({
  selector: 'app-msi-tabla',
  templateUrl: './msi-tabla.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MsiTabla {
  readonly resumen = input.required<TarjetaResumen[]>();
  readonly mensualidades = input.required<MensualidadMSI[]>();
  readonly planes = input.required<PlanMSI[]>();
  private readonly planesPorId = computed(() => new Map(this.planes().map(p => [p.id, p])));
  protected readonly mensualidadesVisibles = computed(() =>
    obtenerMensualidadesVisibles(this.resumen(), this.mensualidades()),
  );

  protected nombrePlan(id: string): string {
    return this.planesPorId().get(id)?.establecimiento ?? 'Plan no encontrado';
  }

  protected mesesPlan(id: string): number {
    return this.planesPorId().get(id)?.numeroMeses ?? 0;
  }

  protected dinero(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
