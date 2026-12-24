import { Injectable } from '@angular/core';
import { db } from '../database';
import { ESTADO_SUSCRIPCION, EstadoSuscripcion, Suscripcion } from '../models';
import { FRECUENCIA_MENSUAL } from '../models';
import { obtenerEstadoSuscripcion, puedeTransicionar } from '../../features/suscripciones/domain/estado-suscripcion';

export function validarSuscripcion(s: Suscripcion): void {
  if (
    !s.id?.trim() ||
    !s.tarjetaId?.trim() ||
    !s.nombre?.trim() ||
    !Number.isSafeInteger(s.montoCentavos) ||
    s.montoCentavos <= 0 ||
    !Object.values(FRECUENCIA_MENSUAL).includes(s.frecuencia) ||
    typeof s.activa !== 'boolean' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(s.proximoCobro)
  ) {
    throw new Error('Suscripcion invalida.');
  }
  const [anio, mes, dia] = s.proximoCobro.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() + 1 !== mes || fecha.getUTCDate() !== dia) {
    throw new Error('Fecha de proximo cobro invalida.');
  }
  const estado = obtenerEstadoSuscripcion(s);
  if (!Object.values(ESTADO_SUSCRIPCION).includes(estado)) {
    throw new Error('Estado de suscripción inválido.');
  }
}

function normalizarSuscripcion(s: Suscripcion): Suscripcion {
  const estado = obtenerEstadoSuscripcion(s);

  return {
    ...s,
    estado,
    activa: estado === ESTADO_SUSCRIPCION.ACTIVA,
  };
}

@Injectable({ providedIn: 'root' })
export class SuscripcionesRepository {
  async guardarSuscripcion(s: Suscripcion): Promise<void> {
    const normalizada = normalizarSuscripcion(s);

    validarSuscripcion(normalizada);

    await db.transaction('rw', db.tarjetas, db.suscripciones, async () => {
      if (!(await db.tarjetas.get(normalizada.tarjetaId))) {
        throw new Error('La tarjeta no existe.');
      }

      await db.suscripciones.add(normalizada);
    });
  }

  obtenerSuscripciones(tarjetaId?: string): Promise<Suscripcion[]> {
    return tarjetaId === undefined
      ? db.suscripciones.toArray()
      : db.suscripciones.where('tarjetaId').equals(tarjetaId).toArray();
  }

  async actualizarSuscripcion(s: Suscripcion): Promise<void> {
    const normalizada = normalizarSuscripcion(s);

    validarSuscripcion(normalizada);

    await db.transaction('rw', db.tarjetas, db.suscripciones, async () => {
      const anterior = await db.suscripciones.get(normalizada.id);

      if (!anterior) {
        throw new Error('La suscripcion no existe.');
      }

      if (anterior.tarjetaId !== normalizada.tarjetaId) {
        throw new Error('No se permite cambiar la tarjeta asociada.');
      }

      if (!(await db.tarjetas.get(normalizada.tarjetaId))) {
        throw new Error('La tarjeta no existe.');
      }

      await db.suscripciones.put(normalizada);
    });
  }

  desactivarSuscripcion(id: string): Promise<void> {
    return this.cambiarEstado(id, ESTADO_SUSCRIPCION.SUSPENDIDA);
  }

  obtenerPorId(id: string): Promise<Suscripcion | undefined> {
    return db.suscripciones.get(id);
  }

  async cambiarEstado(id: string, nuevoEstado: EstadoSuscripcion): Promise<void> {
    await db.transaction('rw', db.suscripciones, async () => {
      const suscripcion = await db.suscripciones.get(id);

      if (!suscripcion) {
        throw new Error('La suscripción no existe.');
      }

      const estadoActual = obtenerEstadoSuscripcion(suscripcion);

      if (!puedeTransicionar(estadoActual, nuevoEstado)) {
        throw new Error(`No se permite cambiar de ${estadoActual} a ${nuevoEstado}.`);
      }

      await db.suscripciones.update(id, {
        estado: nuevoEstado,
        activa: nuevoEstado === ESTADO_SUSCRIPCION.ACTIVA,
      });
    });
  }
}
