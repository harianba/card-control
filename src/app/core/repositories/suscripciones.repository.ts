import { Injectable } from '@angular/core';
import { db } from '../database';
import { ESTADO_SUSCRIPCION, type EstadoSuscripcion, FRECUENCIA_MENSUAL, type Suscripcion } from '../models';
import { obtenerEstadoSuscripcion, puedeTransicionar } from '../../features/suscripciones/domain/estado-suscripcion';
import {
  type ProgramacionSuscripcion,
  validarProgramacion,
  validarProgramaciones,
} from '../../features/suscripciones/domain/programacion-suscripcion';

import {
  validarVigenciasEstado,
  type VigenciaEstadoSuscripcion,
} from '../../features/suscripciones/domain/vigencia-estado-suscripcion';

export function fechaLocalHoy(): string {
  const hoy = new Date();

  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

function diaAnterior(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);

  const resultado = new Date(Date.UTC(anio, mes - 1, dia - 1));

  return resultado.toISOString().slice(0, 10);
}

function cambioProgramacion(anterior: Suscripcion, nueva: Suscripcion): boolean {
  return (
    anterior.montoCentavos !== nueva.montoCentavos ||
    anterior.frecuencia !== nueva.frecuencia ||
    anterior.proximoCobro !== nueva.proximoCobro
  );
}

function normalizarSuscripcion(s: Suscripcion): Suscripcion {
  const estado = obtenerEstadoSuscripcion(s);

  return {
    ...s,
    estado,
    activa: estado === ESTADO_SUSCRIPCION.ACTIVA,
  };
}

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

@Injectable({ providedIn: 'root' })
export class SuscripcionesRepository {
  async guardarSuscripcion(s: Suscripcion): Promise<void> {
    const normalizada = normalizarSuscripcion(s);

    validarSuscripcion(normalizada);

    const fechaRegistro = fechaLocalHoy();

    await db.transaction(
      'rw',
      [db.tarjetas, db.suscripciones, db.programacionesSuscripcion, db.vigenciasEstadoSuscripcion],
      async () => {
        const tarjeta = await db.tarjetas.get(normalizada.tarjetaId);

        if (!tarjeta) {
          throw new Error('La tarjeta no existe.');
        }

        await db.suscripciones.add(normalizada);

        await db.programacionesSuscripcion.add({
          id: `${normalizada.id}:inicial`,
          suscripcionId: normalizada.id,
          fechaInicio: normalizada.proximoCobro,
          montoCentavos: normalizada.montoCentavos,
          frecuencia: normalizada.frecuencia,
          proximoCobro: normalizada.proximoCobro,
        });

        await db.vigenciasEstadoSuscripcion.add({
          id: `${normalizada.id}:estado-inicial`,
          suscripcionId: normalizada.id,
          estado: normalizada.estado ?? ESTADO_SUSCRIPCION.PENDIENTE,
          fechaInicio: fechaRegistro,
        });
      },
    );
  }

  obtenerSuscripciones(tarjetaId?: string): Promise<Suscripcion[]> {
    return tarjetaId === undefined
      ? db.suscripciones.toArray()
      : db.suscripciones.where('tarjetaId').equals(tarjetaId).toArray();
  }

  obtenerPorId(id: string): Promise<Suscripcion | undefined> {
    return db.suscripciones.get(id);
  }

  async actualizarSuscripcion(s: Suscripcion): Promise<void> {
    const normalizada = normalizarSuscripcion(s);

    validarSuscripcion(normalizada);

    await db.transaction(
      'rw',
      [db.tarjetas, db.suscripciones, db.programacionesSuscripcion, db.confirmacionesCobro, db.movimientos],
      async () => {
        const anterior = await db.suscripciones.get(normalizada.id);

        if (!anterior) {
          throw new Error('La suscripción no existe.');
        }

        if (anterior.tarjetaId !== normalizada.tarjetaId) {
          throw new Error('No se permite cambiar la tarjeta asociada.');
        }

        const tarjeta = await db.tarjetas.get(normalizada.tarjetaId);

        if (!tarjeta) {
          throw new Error('La tarjeta no existe.');
        }

        if (cambioProgramacion(anterior, normalizada)) {
          const programaciones = await db.programacionesSuscripcion
            .where('suscripcionId')
            .equals(normalizada.id)
            .toArray();

          const vigente = programaciones.find(p => p.fechaFin === undefined);

          if (!vigente) {
            throw new Error('No existe una programación vigente.');
          }

          const confirmaciones = await db.confirmacionesCobro.where('suscripcionId').equals(normalizada.id).toArray();

          const movimientos = await db.movimientos.where('tarjetaId').equals(normalizada.tarjetaId).toArray();

          const tieneMovimientosAsociados = movimientos.some(m => m.suscripcionId === normalizada.id);

          const tieneHistorialFinanciero = confirmaciones.length > 0 || tieneMovimientosAsociados;

          const esProgramacionInicial = programaciones.length === 1 && vigente.id === `${normalizada.id}:inicial`;

          if (esProgramacionInicial && !tieneHistorialFinanciero) {
            const corregida: ProgramacionSuscripcion = {
              ...vigente,
              fechaInicio: normalizada.proximoCobro,
              proximoCobro: normalizada.proximoCobro,
              montoCentavos: normalizada.montoCentavos,
              frecuencia: normalizada.frecuencia,
            };

            validarProgramacion(corregida);

            await db.programacionesSuscripcion.put(corregida);
          } else {
            const nuevaFechaInicio = normalizada.proximoCobro;

            if (nuevaFechaInicio <= vigente.fechaInicio) {
              throw new Error('La nueva programación debe comenzar después de la anterior.');
            }

            const cerrada: ProgramacionSuscripcion = {
              ...vigente,
              fechaFin: diaAnterior(nuevaFechaInicio),
            };

            const nueva: ProgramacionSuscripcion = {
              id: crypto.randomUUID(),
              suscripcionId: normalizada.id,
              fechaInicio: nuevaFechaInicio,
              montoCentavos: normalizada.montoCentavos,
              frecuencia: normalizada.frecuencia,
              proximoCobro: normalizada.proximoCobro,
            };

            validarProgramacion(cerrada);
            validarProgramacion(nueva);

            validarProgramaciones([...programaciones.filter(p => p.id !== vigente.id), cerrada, nueva]);

            await db.programacionesSuscripcion.put(cerrada);
            await db.programacionesSuscripcion.add(nueva);
          }
        }

        await db.suscripciones.put(normalizada);
      },
    );
  }

  desactivarSuscripcion(id: string): Promise<void> {
    return this.cambiarEstado(id, ESTADO_SUSCRIPCION.SUSPENDIDA);
  }

  async cambiarEstado(id: string, nuevoEstado: EstadoSuscripcion): Promise<void> {
    const fechaCambio = fechaLocalHoy();

    await db.transaction('rw', [db.suscripciones, db.vigenciasEstadoSuscripcion], async () => {
      const suscripcion = await db.suscripciones.get(id);

      if (!suscripcion) {
        throw new Error('La suscripción no existe.');
      }

      const estadoActual = obtenerEstadoSuscripcion(suscripcion);

      if (!puedeTransicionar(estadoActual, nuevoEstado)) {
        throw new Error(`No se permite cambiar de ${estadoActual} a ${nuevoEstado}.`);
      }

      const vigencias = await db.vigenciasEstadoSuscripcion.where('suscripcionId').equals(id).toArray();

      const vigente = vigencias.find(v => v.fechaFin === undefined);

      if (!vigente) {
        throw new Error('No existe una vigencia de estado actual.');
      }

      const nuevas: VigenciaEstadoSuscripcion[] = vigencias.filter(v => v.id !== vigente.id);

      if (vigente.fechaInicio === fechaCambio) {
        const actualizada: VigenciaEstadoSuscripcion = {
          ...vigente,
          estado: nuevoEstado,
        };

        nuevas.push(actualizada);

        await db.vigenciasEstadoSuscripcion.update(vigente.id, {
          estado: nuevoEstado,
        });
      } else {
        if (vigente.fechaInicio > fechaCambio) {
          throw new Error('No se permite registrar un cambio anterior a la vigencia actual.');
        }

        const cerrada: VigenciaEstadoSuscripcion = {
          ...vigente,
          fechaFin: diaAnterior(fechaCambio),
        };

        const nueva: VigenciaEstadoSuscripcion = {
          id: crypto.randomUUID(),
          suscripcionId: id,
          estado: nuevoEstado,
          fechaInicio: fechaCambio,
        };

        nuevas.push(cerrada, nueva);

        await db.vigenciasEstadoSuscripcion.put(cerrada);
        await db.vigenciasEstadoSuscripcion.add(nueva);
      }

      validarVigenciasEstado(nuevas);

      await db.suscripciones.update(id, {
        estado: nuevoEstado,
        activa: nuevoEstado === ESTADO_SUSCRIPCION.ACTIVA,
      });
    });
  }

  async repararHistorialSuscripcion(id: string): Promise<{
    programacionCreada: boolean;
    vigenciaCreada: boolean;
  }> {
    return db.transaction(
      'rw',
      [db.suscripciones, db.programacionesSuscripcion, db.vigenciasEstadoSuscripcion],
      async () => {
        const suscripcion = await db.suscripciones.get(id);

        if (!suscripcion) {
          throw new Error('La suscripción no existe.');
        }

        const programaciones = await db.programacionesSuscripcion.where('suscripcionId').equals(id).toArray();

        const vigencias = await db.vigenciasEstadoSuscripcion.where('suscripcionId').equals(id).toArray();

        let programacionCreada = false;
        let vigenciaCreada = false;

        if (programaciones.length === 0) {
          await db.programacionesSuscripcion.add({
            id: `${id}:inicial`,
            suscripcionId: id,
            fechaInicio: suscripcion.proximoCobro,
            montoCentavos: suscripcion.montoCentavos,
            frecuencia: suscripcion.frecuencia,
            proximoCobro: suscripcion.proximoCobro,
          });

          programacionCreada = true;
        }

        if (vigencias.length === 0) {
          await db.vigenciasEstadoSuscripcion.add({
            id: `${id}:estado-inicial`,
            suscripcionId: id,
            estado: obtenerEstadoSuscripcion(suscripcion),
            fechaInicio: fechaLocalHoy(),
          });

          vigenciaCreada = true;
        }

        return {
          programacionCreada,
          vigenciaCreada,
        };
      },
    );
  }
}
