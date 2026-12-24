import { Injectable } from '@angular/core';
import { db } from '../database';
import type { Suscripcion } from '../models';
import { FRECUENCIA_MENSUAL } from '../models';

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
}

@Injectable({ providedIn: 'root' })
export class SuscripcionesRepository {
  async guardarSuscripcion(s: Suscripcion): Promise<void> {
    validarSuscripcion(s);
    await db.transaction('rw', db.tarjetas, db.suscripciones, async () => {
      if (!(await db.tarjetas.get(s.tarjetaId))) throw new Error('La tarjeta no existe.');
      await db.suscripciones.add(s); // Duplicate id fails, never silently overwrites.
    });
  }

  obtenerSuscripciones(tarjetaId?: string): Promise<Suscripcion[]> {
    return tarjetaId === undefined
      ? db.suscripciones.toArray()
      : db.suscripciones.where('tarjetaId').equals(tarjetaId).toArray();
  }

  async actualizarSuscripcion(s: Suscripcion): Promise<void> {
    validarSuscripcion(s);
    await db.transaction('rw', db.tarjetas, db.suscripciones, async () => {
      const anterior = await db.suscripciones.get(s.id);
      if (!anterior) throw new Error('La suscripcion no existe.');
      if (anterior.tarjetaId !== s.tarjetaId) throw new Error('No se permite cambiar la tarjeta asociada.');
      if (!(await db.tarjetas.get(s.tarjetaId))) throw new Error('La tarjeta no existe.');
      await db.suscripciones.put(s);
    });
  }

  async desactivarSuscripcion(id: string): Promise<void> {
    const modificados = await db.suscripciones.update(id, { activa: false });
    if (modificados !== 1) throw new Error('La suscripcion no existe.');
  }

  obtenerPorId(id: string): Promise<Suscripcion | undefined> {
    return db.suscripciones.get(id);
  }
}
