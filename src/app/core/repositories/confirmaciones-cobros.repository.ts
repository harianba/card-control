import { Injectable } from '@angular/core';
import type { ConfirmacionCobroPersistida } from '../../features/suscripciones/domain/confirmacion-cobros';
import { idOcurrencia } from '../../features/suscripciones/domain/confirmacion-cobros';
import { db, TarjetasDatabase } from '../database';
import type { Movimiento } from '../models';

@Injectable({ providedIn: 'root' })
export class ConfirmacionesCobrosRepository {
  private readonly database: TarjetasDatabase;

  constructor(database: TarjetasDatabase = db) {
    this.database = database;
  }

  obtenerConfirmaciones(suscripcionId: string): Promise<ConfirmacionCobroPersistida[]> {
    return this.database.confirmacionesCobro.where('suscripcionId').equals(suscripcionId).toArray();
  }

  async confirmarCobro(suscripcionId: string, fechaProgramada: string, movimiento: Movimiento): Promise<void> {
    const { database } = this;
    const id = idOcurrencia(suscripcionId, fechaProgramada);

    if (
      !movimiento.id ||
      !movimiento.periodoId ||
      !movimiento.tarjetaId ||
      movimiento.tipo !== 'COMPRA' ||
      !Number.isSafeInteger(movimiento.montoCentavos) ||
      movimiento.montoCentavos <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(movimiento.fecha)
    ) {
      throw new Error('Movimiento de suscripcion invalido.');
    }

    await database.transaction(
      'rw',
      database.suscripciones,
      database.tarjetas,
      database.movimientos,
      database.confirmacionesCobro,
      async () => {
        const suscripcion = await database.suscripciones.get(suscripcionId);

        if (!suscripcion || !suscripcion.activa) {
          throw new Error('La suscripcion no existe o esta inactiva.');
        }

        if (suscripcion.tarjetaId !== movimiento.tarjetaId || suscripcion.montoCentavos !== movimiento.montoCentavos) {
          throw new Error('El movimiento no coincide con la suscripcion.');
        }

        if (!(await database.tarjetas.get(movimiento.tarjetaId))) {
          throw new Error('La tarjeta no existe.');
        }

        if (await database.confirmacionesCobro.get(id)) {
          throw new Error('Este cobro ya fue confirmado.');
        }

        const confirmacion: ConfirmacionCobroPersistida = {
          id,
          suscripcionId,
          fechaProgramada,
          movimientoId: movimiento.id,
        };

        await database.movimientos.add(movimiento);
        await database.confirmacionesCobro.add(confirmacion);
      },
    );
  }
}
