import { Injectable } from '@angular/core';
import { db } from '../database';
import { MensualidadMSI, Movimiento, PagoTarjeta, PlanMSI, TarjetaCredito } from '../models';

@Injectable({ providedIn: 'root' })
export class TarjetasRepository {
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
