import { Injectable } from '@angular/core';
import { db } from '../database';
import type { Movimiento } from '../models';
import { idOcurrencia } from '../../features/suscripciones/domain/confirmacion-cobros';
import type { ConfirmacionCobroPersistida } from '../../features/suscripciones/domain/confirmacion-cobros';

@Injectable({ providedIn: 'root' })
export class ConfirmacionesCobrosRepository {
  obtenerConfirmaciones(suscripcionId: string): Promise<ConfirmacionCobroPersistida[]> {
    return db.confirmacionesCobro.where('suscripcionId').equals(suscripcionId).toArray();
  }

  /** Atomic operation: both records are inserted, or neither is. */
  async confirmarCobro(suscripcionId: string, fechaProgramada: string, movimiento: Movimiento): Promise<void> {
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
    await db.transaction('rw', db.suscripciones, db.tarjetas, db.movimientos, db.confirmacionesCobro, async () => {
      const suscripcion = await db.suscripciones.get(suscripcionId);
      if (!suscripcion || !suscripcion.activa) throw new Error('La suscripcion no existe o esta inactiva.');
      if (suscripcion.tarjetaId !== movimiento.tarjetaId || suscripcion.montoCentavos !== movimiento.montoCentavos) {
        throw new Error('El movimiento no coincide con la suscripcion.');
      }
      if (!(await db.tarjetas.get(movimiento.tarjetaId))) throw new Error('La tarjeta no existe.');
      if (await db.confirmacionesCobro.get(id)) throw new Error('Este cobro ya fue confirmado.');
      const confirmacion: ConfirmacionCobroPersistida = {
        id,
        suscripcionId,
        fechaProgramada,
        movimientoId: movimiento.id,
      };
      // add() en la clave primaria protege tambien frente a confirmaciones simultaneas.
      await db.movimientos.add(movimiento);
      await db.confirmacionesCobro.add(confirmacion);
    });
  }
}
