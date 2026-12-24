import { inject, Injectable } from '@angular/core';
import type { ConfirmacionCobroPersistida } from '../../features/suscripciones/domain/confirmacion-cobros';
import { idOcurrencia } from '../../features/suscripciones/domain/confirmacion-cobros';
import { validarOcurrencia } from '../../features/suscripciones/domain/validar-ocurrencia';
import { TARJETAS_DATABASE } from '../database.token';
import type { Movimiento } from '../models';
import { permiteProyeccion } from '../../features/suscripciones/domain/estado-suscripcion';

@Injectable({ providedIn: 'root' })
export class ConfirmacionesCobrosRepository {
  private readonly database = inject(TARJETAS_DATABASE);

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

        if (!suscripcion || !permiteProyeccion(suscripcion)) {
          throw new Error('La suscripcion no existe o esta inactiva.');
        }

        validarOcurrencia(suscripcion, fechaProgramada);
        if (
          movimiento.suscripcionId !== suscripcion.id ||
          movimiento.fecha !== fechaProgramada ||
          movimiento.establecimiento !== suscripcion.nombre
        ) {
          throw new Error('El movimiento no corresponde a la ocurrencia.');
        }

        if (suscripcion.tarjetaId !== movimiento.tarjetaId || suscripcion.montoCentavos !== movimiento.montoCentavos) {
          throw new Error('El movimiento no coincide con la suscripcion.');
        }

        const tarjeta = await database.tarjetas.get(movimiento.tarjetaId);

        if (!tarjeta || !tarjeta.activa) {
          throw new Error('La tarjeta no existe o está inactiva.');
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

  async vincularMovimientoExistente(
    suscripcionId: string,
    fechaProgramada: string,
    movimientoId: string,
  ): Promise<void> {
    const { database } = this;
    const id = idOcurrencia(suscripcionId, fechaProgramada);

    if (!movimientoId.trim()) {
      throw new Error('Identificador de movimiento inválido.');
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
          throw new Error('La suscripción no existe o está inactiva.');
        }

        validarOcurrencia(suscripcion, fechaProgramada);

        const tarjeta = await database.tarjetas.get(suscripcion.tarjetaId);

        if (!tarjeta || !tarjeta.activa) {
          throw new Error('La tarjeta no existe o está inactiva.');
        }

        if (await database.confirmacionesCobro.get(id)) {
          throw new Error('Este cobro ya fue confirmado.');
        }

        const movimiento = await database.movimientos.get(movimientoId);

        if (!movimiento) {
          throw new Error('El movimiento no existe.');
        }

        if (
          movimiento.tarjetaId !== suscripcion.tarjetaId ||
          movimiento.tipo !== 'COMPRA' ||
          movimiento.montoCentavos !== suscripcion.montoCentavos ||
          movimiento.fecha !== fechaProgramada ||
          movimiento.establecimiento.trim().toLocaleLowerCase('es-MX') !==
            suscripcion.nombre.trim().toLocaleLowerCase('es-MX')
        ) {
          throw new Error('El movimiento no coincide con el cobro programado.');
        }

        if (movimiento.suscripcionId && movimiento.suscripcionId !== suscripcion.id) {
          throw new Error('El movimiento pertenece a otra suscripción.');
        }

        const vinculacionExistente = await database.confirmacionesCobro
          .where('movimientoId')
          .equals(movimientoId)
          .first();

        if (vinculacionExistente) {
          throw new Error('El movimiento ya está vinculado a otra confirmación.');
        }

        await database.confirmacionesCobro.add({
          id,
          suscripcionId,
          fechaProgramada,
          movimientoId,
        });
      },
    );
  }

  async buscarMovimientosCoincidentes(
    tarjetaId: string,
    fecha: string,
    montoCentavos: number,
    establecimiento: string,
  ): Promise<Movimiento[]> {
    const { database } = this;

    const movimientos = await database.movimientos.where('tarjetaId').equals(tarjetaId).toArray();

    const confirmaciones = await database.confirmacionesCobro.toArray();

    const movimientosConfirmados = new Set(confirmaciones.map(c => c.movimientoId));

    const nombreNormalizado = establecimiento.trim().toLocaleLowerCase('es-MX');

    return movimientos.filter(
      m =>
        m.tipo === 'COMPRA' &&
        m.fecha === fecha &&
        m.montoCentavos === montoCentavos &&
        m.establecimiento.trim().toLocaleLowerCase('es-MX') === nombreNormalizado &&
        !movimientosConfirmados.has(m.id) &&
        !m.suscripcionId,
    );
  }
}
