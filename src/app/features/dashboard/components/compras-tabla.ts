import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Movimiento } from '../../../core/models';
import { TarjetaResumen } from './resumen.models';
import { ConfirmacionCobroPersistida } from '../../suscripciones/domain/confirmacion-cobros';
import {
  obtenerOrigenMovimiento,
  ORIGEN_MOVIMIENTO,
  OrigenMovimiento,
} from '../../movimientos/domain/origen-movimiento';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-compras-tabla',
  imports: [FechaPresentacionPipe, TagModule],
  templateUrl: './compras-tabla.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComprasTabla {
  readonly resumen = input.required<TarjetaResumen[]>();
  readonly movimientos = input.required<Movimiento[]>();
  readonly confirmaciones = input<ConfirmacionCobroPersistida[]>([]);

  protected dinero(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  protected origen(movimiento: Movimiento): OrigenMovimiento {
    return obtenerOrigenMovimiento(movimiento, this.confirmaciones());
  }

  protected etiquetaOrigen(movimiento: Movimiento): string {
    switch (this.origen(movimiento)) {
      case ORIGEN_MOVIMIENTO.SUSCRIPCION:
        return 'Suscripción';

      case ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA:
        return 'Suscripción vinculada';

      default:
        return 'Manual';
    }
  }

  protected severidadOrigen(movimiento: Movimiento): 'secondary' | 'info' | 'success' {
    switch (this.origen(movimiento)) {
      case ORIGEN_MOVIMIENTO.SUSCRIPCION:
        return 'info';

      case ORIGEN_MOVIMIENTO.SUSCRIPCION_VINCULADA:
        return 'success';

      default:
        return 'secondary';
    }
  }

  protected readonly movimientosVisibles = computed(() => {
    const resumenPorPeriodo = new Map(this.resumen().map(r => [r.periodo.id, r]));

    return this.movimientos()
      .filter(m => resumenPorPeriodo.has(m.periodoId))
      .map(m => ({
        movimiento: m,
        resumen: resumenPorPeriodo.get(m.periodoId)!,
      }))
      .sort((a, b) => a.movimiento.fecha.localeCompare(b.movimiento.fecha));
  });
}
