import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import type { Suscripcion, TarjetaCredito } from '../../../core/models';
import { ConfirmacionCobro, idOcurrencia } from '../domain/confirmacion-cobros';
import { CobroProyectado, proyectarSuscripcion } from '../domain/proyeccion-suscripciones';

@Component({
  selector: 'app-proximos-cobros',
  standalone: true,
  imports: [FormsModule, SelectModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './proximos-cobros.html',
})
export class ProximosCobros {
  readonly suscripciones = input.required<Suscripcion[]>();
  readonly tarjetas = input.required<TarjetaCredito[]>();
  protected readonly cantidad = signal(3);
  protected readonly opciones = [
    { label: '3 cobros', value: 3 },
    { label: '6 cobros', value: 6 },
    { label: '12 cobros', value: 12 },
  ];

  protected readonly cobros = computed(() => {
    const nombres = new Map(this.tarjetas().map(t => [t.id, t.nombre]));
    return this.suscripciones()
      .flatMap(s =>
        proyectarSuscripcion(s, this.cantidad()).map(c => ({
          ...c,
          nombre: s.nombre,
          tarjeta: nombres.get(s.tarjetaId) ?? s.tarjetaId,
        })),
      )
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  });

  protected readonly total = computed(() => this.cobros().reduce((n, c) => n + c.montoCentavos, 0));
  readonly confirmaciones = input<ConfirmacionCobro[]>([]);
  readonly procesandoId = input<string | null>(null);
  readonly confirmar = output<CobroProyectado>();
  protected readonly totalPendiente = computed(() =>
    this.cobros()
      .filter(c => !this.estaConfirmado(c))
      .reduce((total, c) => total + c.montoCentavos, 0),
  );

  protected dinero(n: number): string {
    return (n / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  protected readonly confirmadas = computed(() => new Set(this.confirmaciones().map(c => c.ocurrenciaId)));

  protected estaConfirmado(cobro: CobroProyectado): boolean {
    return this.confirmadas().has(idOcurrencia(cobro.suscripcionId, cobro.fecha));
  }

  protected estaProcesando(cobro: CobroProyectado): boolean {
    return this.procesandoId() === idOcurrencia(cobro.suscripcionId, cobro.fecha);
  }

  protected solicitarConfirmacion(cobro: CobroProyectado): void {
    if (this.estaConfirmado(cobro) || this.procesandoId()) return;

    this.confirmar.emit(cobro);
  }
}
