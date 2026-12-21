import { Injectable } from '@angular/core';
import { db } from '../database';
import { ConfiguracionCorte, MensualidadMSI, Movimiento, PagoTarjeta, PlanMSI, TarjetaCredito } from '../models';

@Injectable({ providedIn: 'root' })
export class TarjetasRepository {
  async guardarSaldoInicial(
    saldo: import('../../features/saldos-iniciales/domain/saldo-inicial.model').SaldoInicial,
  ): Promise<void> {
    if (
      !saldo.tarjetaId ||
      !saldo.periodoId ||
      saldo.id !== `${saldo.tarjetaId}:${saldo.periodoId}` ||
      !Number.isSafeInteger(saldo.montoCentavos) ||
      saldo.montoCentavos < 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(saldo.fechaRegistro)
    ) {
      throw new Error('Saldo inicial invalido.');
    }
    await db.transaction('rw', [db.tarjetas, db.saldosIniciales], async () => {
      const tarjeta = await db.tarjetas.get(saldo.tarjetaId);
      if (!tarjeta) throw new Error('La tarjeta no existe.');
      if (await db.saldosIniciales.where('[tarjetaId+periodoId]').equals([saldo.tarjetaId, saldo.periodoId]).first()) {
        throw new Error('Ya existe un saldo inicial para este periodo.');
      }
      await db.saldosIniciales.add(saldo);
    });
  }

  obtenerSaldosIniciales(
    tarjetaId: string,
  ): Promise<import('../../features/saldos-iniciales/domain/saldo-inicial.model').SaldoInicial[]> {
    return db.saldosIniciales.where('tarjetaId').equals(tarjetaId).toArray();
  }

  async programarCorte(tarjetaId: string, desdePeriodo: string, diaCorte: number): Promise<void> {
    await db.transaction(
      'rw',
      [db.tarjetas, db.configuracionesCorte, db.movimientos, db.mensualidades, db.planesMsi, db.pagos, db.vencimientos],
      async () => {
        const tarjeta = await db.tarjetas.get(tarjetaId);
        if (!tarjeta) throw new Error('La tarjeta no existe.');
        const movimientos = await db.movimientos.where('tarjetaId').equals(tarjetaId).toArray();
        const cuotas = await db.mensualidades.toArray();
        const planes = await db.planesMsi.where('tarjetaId').equals(tarjetaId).toArray();
        const idsPlanes = new Set(planes.map(plan => plan.id));
        const pagos = await db.pagos.where('tarjetaId').equals(tarjetaId).toArray();
        const vencimientos = await db.vencimientos.where('tarjetaId').equals(tarjetaId).toArray();
        const afectado = (id: string): boolean =>
          id.startsWith(`${tarjetaId}-`) && id.slice(tarjetaId.length + 1, tarjetaId.length + 8) >= desdePeriodo;
        if (
          movimientos.some(m => afectado(m.periodoId)) ||
          cuotas.some(c => idsPlanes.has(c.planId) && afectado(c.periodoId)) ||
          pagos.some(p => afectado(p.periodoId)) ||
          vencimientos.some(v => afectado(v.id))
        ) {
          throw new Error(
            'Existen movimientos, MSI, pagos o vencimientos en los periodos afectados. No se modificó el corte.',
          );
        }
        await db.configuracionesCorte.put({ id: `${tarjetaId}-${desdePeriodo}`, tarjetaId, desdePeriodo, diaCorte });
      },
    );
  }

  obtenerConfiguracionesCorte(tarjetaId: string): Promise<ConfiguracionCorte[]> {
    return db.configuracionesCorte.where('tarjetaId').equals(tarjetaId).toArray();
  }

  async guardarAdministracion(
    id: string,
    datos: { nombre: string; banco: string; color: string; activa: boolean },
  ): Promise<void> {
    await db.transaction('rw', db.tarjetas, async () => {
      const existente = await db.tarjetas.get(id);
      if (!existente) throw new Error('La tarjeta no existe.');
      const actualizadas = await db.tarjetas.update(id, datos);
      if (actualizadas !== 1) throw new Error('No fue posible actualizar la tarjeta.');
    });
  }

  async guardarVencimiento(tarjetaId: string, periodoId: string, fechaLimitePago: string): Promise<void> {
    await db.vencimientos.put({ id: periodoId, tarjetaId, fechaLimitePago });
  }

  async obtenerVencimientos(): Promise<import('../models').VencimientoPeriodo[]> {
    return db.vencimientos.toArray();
  }

  async actualizarDatosTarjeta(id: string, datos: { nombre: string; banco: string; color: string }): Promise<void> {
    const existente = await db.tarjetas.get(id);
    if (!existente) throw new Error('La tarjeta no existe.');
    await db.tarjetas.update(id, datos);
  }

  async cambiarEstadoTarjeta(id: string, activa: boolean): Promise<void> {
    const tarjeta = await db.tarjetas.get(id);
    if (!tarjeta) throw new Error('La tarjeta no existe.');
    await db.tarjetas.update(id, { activa });
  }

  async cargarTodo(): Promise<{
    tarjetas: TarjetaCredito[];
    movimientos: Movimiento[];
    mensualidades: MensualidadMSI[];
    pagos: PagoTarjeta[];
    planes: PlanMSI[];
  }> {
    const [tarjetas, movimientos, mensualidades, pagos, planes] = await Promise.all([
      db.tarjetas.toArray(),
      db.movimientos.toArray(),
      db.mensualidades.toArray(),
      db.pagos.toArray(),
      db.planesMsi.toArray(),
    ]);
    return { tarjetas, movimientos, mensualidades, pagos, planes };
  }

  guardarTarjeta(tarjeta: TarjetaCredito): Promise<string> {
    return db.tarjetas.add(tarjeta);
  }

  guardarMovimiento(movimiento: Movimiento): Promise<string> {
    return db.movimientos.add(movimiento);
  }

  guardarPago(pago: PagoTarjeta): Promise<string> {
    return db.pagos.add(pago);
  }

  async guardarPlan(plan: PlanMSI, cuotas: MensualidadMSI[]): Promise<void> {
    await db.transaction('rw', db.planesMsi, db.mensualidades, async () => {
      await db.planesMsi.add(plan);
      await db.mensualidades.bulkAdd(cuotas);
    });
  }
}
