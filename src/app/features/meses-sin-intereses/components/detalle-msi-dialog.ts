import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import type { TarjetaCredito } from '../../../core/models';
import { formatoPeriodo } from '../../../shared/utils/formato-periodo';

import {
  POSICION_MENSUALIDAD_MSI,
  type DetalleMensualidadMSI,
  type PosicionMensualidadMSI,
} from '../domain/detalle-mensualidades-msi';

import type { ResumenPlanMSI } from '../domain/resumen-planes-msi';

interface ConfiguracionPosicion {
  etiqueta: string;
  severidad: 'secondary' | 'info' | 'success';
}

@Component({
  selector: 'app-detalle-msi-dialog',
  standalone: true,
  imports: [CurrencyPipe, ButtonModule, DialogModule, TableModule, TagModule],
  templateUrl: './detalle-msi-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetalleMsiDialog {
  readonly visible = input(false);

  readonly plan = input<ResumenPlanMSI | null>(null);

  readonly mensualidades = input<DetalleMensualidadMSI[]>([]);

  readonly tarjetas = input<TarjetaCredito[]>([]);

  readonly cerrar = output<void>();

  private readonly nombresTarjetas = computed(() => new Map(this.tarjetas().map(t => [t.id, t.nombre])));

  private readonly configuracionPosiciones: Record<PosicionMensualidadMSI, ConfiguracionPosicion> = {
    [POSICION_MENSUALIDAD_MSI.ANTERIOR]: {
      etiqueta: 'Anterior',
      severidad: 'secondary',
    },
    [POSICION_MENSUALIDAD_MSI.ACTUAL]: {
      etiqueta: 'Actual',
      severidad: 'info',
    },
    [POSICION_MENSUALIDAD_MSI.FUTURA]: {
      etiqueta: 'Futura',
      severidad: 'success',
    },
  };

  protected readonly totalFuturo = computed(() =>
    this.mensualidades()
      .filter(cuota => cuota.posicion === POSICION_MENSUALIDAD_MSI.FUTURA)
      .reduce((total, cuota) => total + cuota.montoCentavos, 0),
  );

  protected nombreTarjeta(id: string): string {
    return this.nombresTarjetas().get(id) ?? id;
  }

  protected etiquetaPosicion(posicion: PosicionMensualidadMSI): string {
    return this.configuracionPosiciones[posicion].etiqueta;
  }

  protected severidadPosicion(posicion: PosicionMensualidadMSI): 'secondary' | 'info' | 'success' {
    return this.configuracionPosiciones[posicion].severidad;
  }

  protected etiquetaPeriodo(periodoId: string, tarjetaId: string): string {
    const prefijo = `${tarjetaId}-`;

    if (!periodoId.startsWith(prefijo)) {
      return periodoId;
    }

    const periodo = periodoId.slice(prefijo.length);

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo)) {
      return periodoId;
    }

    const [anio, mes] = periodo.split('-').map(Number);

    return formatoPeriodo(anio, mes);
  }

  protected solicitarCierre(): void {
    this.cerrar.emit();
  }

  protected cambioVisibilidad(visible: boolean): void {
    if (!visible) {
      this.solicitarCierre();
    }
  }
}
