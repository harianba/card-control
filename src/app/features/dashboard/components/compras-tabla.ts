import { FechaPresentacionPipe } from '../../../shared/pipes/fecha-presentacion.pipe';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Movimiento } from '../../../core/models';
import { TarjetaResumen } from './resumen.models';
@Component({
  selector: 'app-compras-tabla',
  imports: [FechaPresentacionPipe],
  templateUrl: './compras-tabla.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComprasTabla {
  readonly resumen = input.required<TarjetaResumen[]>();
  readonly movimientos = input.required<Movimiento[]>();
  protected dinero(c: number): string {
    return (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
