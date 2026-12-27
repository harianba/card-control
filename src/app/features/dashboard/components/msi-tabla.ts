import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MensualidadMSI, PlanMSI } from '../../../core/models';
import { TarjetaResumen } from './resumen.models';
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
  protected nombrePlan(id: string): string {
    return this.planesPorId().get(id)?.establecimiento ?? 'Plan no encontrado';
  }

  protected mesesPlan(id: string): number {
    return this.planesPorId().get(id)?.numeroMeses ?? 0;
  }

  protected dinero(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  protected readonly mensualidadesVisibles = computed(() => {
    const resumenPorPeriodo = new Map(this.resumen().map(r => [r.periodo.id, r]));

    return this.mensualidades()
      .filter(m => resumenPorPeriodo.has(m.periodoId))
      .map(m => ({
        mensualidad: m,
        resumen: resumenPorPeriodo.get(m.periodoId)!,
      }))
      .sort((a, b) => a.resumen.tarjeta.nombre.localeCompare(b.resumen.tarjeta.nombre));
  });
}
