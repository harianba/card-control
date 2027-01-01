import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import type { TarjetaCredito } from '../../../core/models';
import { formatoPeriodo } from '../../../shared/utils/formato-periodo';
import { ESTADO_PLAN_MSI, type EstadoPlanMSI, type ResumenPlanMSI } from '../domain/resumen-planes-msi';
import { ButtonModule } from 'primeng/button';

interface ConfiguracionEstado {
  etiqueta: string;
  severidad: 'secondary' | 'info' | 'success';
}

@Component({
  selector: 'app-planes-msi-tabla',
  standalone: true,
  imports: [CurrencyPipe, TableModule, TagModule, ButtonModule],
  templateUrl: './planes-msi-tabla.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanesMsiTabla {
  readonly planes = input.required<ResumenPlanMSI[]>();

  readonly tarjetas = input.required<TarjetaCredito[]>();

  readonly verMensualidades = output<string>();

  private readonly nombresTarjetas = computed(() => new Map(this.tarjetas().map(t => [t.id, t.nombre])));

  private readonly configuracionEstados: Record<EstadoPlanMSI, ConfiguracionEstado> = {
    [ESTADO_PLAN_MSI.PROGRAMADO]: {
      etiqueta: 'Programado',
      severidad: 'secondary',
    },

    [ESTADO_PLAN_MSI.EN_CURSO]: {
      etiqueta: 'En curso',
      severidad: 'info',
    },

    [ESTADO_PLAN_MSI.FINALIZADO]: {
      etiqueta: 'Finalizado',
      severidad: 'success',
    },
  };

  protected nombreTarjeta(id: string): string {
    return this.nombresTarjetas().get(id) ?? id;
  }

  protected etiquetaEstado(estado: EstadoPlanMSI): string {
    return this.configuracionEstados[estado].etiqueta;
  }

  protected severidadEstado(estado: EstadoPlanMSI): 'secondary' | 'info' | 'success' {
    return this.configuracionEstados[estado].severidad;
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
}
