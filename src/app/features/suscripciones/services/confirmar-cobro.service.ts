import { inject, Injectable } from '@angular/core';
import { periodoDeFechaVigente } from '../../../core/cortes-vigentes';
import type { Movimiento } from '../../../core/models';
import { ConfirmacionesCobrosRepository } from '../../../core/repositories/confirmaciones-cobros.repository';
import { SuscripcionesRepository } from '../../../core/repositories/suscripciones.repository';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { idOcurrencia } from '../domain/confirmacion-cobros';
import type { CobroProyectado } from '../domain/proyeccion-suscripciones';

export interface CobroConfirmado {
  ocurrenciaId: string;
  movimientoId: string;
  periodoId: string;
  anio: number;
  mes: number;
}

@Injectable({ providedIn: 'root' })
export class ConfirmarCobroService {
  private readonly suscripcionesRepository = inject(SuscripcionesRepository);
  private readonly tarjetasRepository = inject(TarjetasRepository);
  private readonly confirmacionesRepository = inject(ConfirmacionesCobrosRepository);

  async confirmar(cobro: CobroProyectado): Promise<CobroConfirmado> {
    const suscripcion = await this.suscripcionesRepository.obtenerPorId(cobro.suscripcionId);

    if (!suscripcion || !suscripcion.activa) {
      throw new Error('La suscripción no existe o está inactiva.');
    }

    if (suscripcion.tarjetaId !== cobro.tarjetaId || suscripcion.montoCentavos !== cobro.montoCentavos) {
      throw new Error('El cobro proyectado ya no coincide con la suscripción.');
    }

    const tarjetas = await this.tarjetasRepository.cargarTodo();
    const tarjeta = tarjetas.tarjetas.find(t => t.id === suscripcion.tarjetaId);

    if (!tarjeta || !tarjeta.activa) {
      throw new Error('La tarjeta no existe o está inactiva.');
    }

    const reglas = await this.tarjetasRepository.obtenerConfiguracionesCorte(tarjeta.id);

    const periodo = periodoDeFechaVigente(tarjeta, cobro.fecha, reglas);

    const movimiento: Movimiento = {
      id: crypto.randomUUID(),
      tarjetaId: tarjeta.id,
      periodoId: periodo.id,
      tipo: 'COMPRA',
      establecimiento: suscripcion.nombre,
      montoCentavos: suscripcion.montoCentavos,
      fecha: cobro.fecha,
      suscripcionId: suscripcion.id,
    };

    await this.confirmacionesRepository.confirmarCobro(suscripcion.id, cobro.fecha, movimiento);

    return {
      ocurrenciaId: idOcurrencia(suscripcion.id, cobro.fecha),
      movimientoId: movimiento.id,
      periodoId: periodo.id,
      anio: periodo.anio,
      mes: periodo.mes,
    };
  }
}
