import Dexie, { Table } from 'dexie';
import type { SaldoInicial } from '../features/saldos-iniciales/domain/saldo-inicial.model';
import { ConfirmacionCobroPersistida } from '../features/suscripciones/domain/confirmacion-cobros';
import type { ConfiguracionCorte } from './models';
import {
  MensualidadMSI,
  Movimiento,
  PagoTarjeta,
  PeriodoFacturacion,
  PlanMSI,
  Suscripcion,
  TarjetaCredito,
  VencimientoPeriodo,
} from './models';
export class TarjetasDatabase extends Dexie {
  confirmacionesCobro!: Table<ConfirmacionCobroPersistida, string>;

  saldosIniciales!: Table<SaldoInicial, string>;
  configuracionesCorte!: Table<ConfiguracionCorte, string>;
  tarjetas!: Table<TarjetaCredito, string>;
  periodos!: Table<PeriodoFacturacion, string>;
  movimientos!: Table<Movimiento, string>;
  planesMsi!: Table<PlanMSI, string>;
  mensualidades!: Table<MensualidadMSI, string>;
  suscripciones!: Table<Suscripcion, string>;
  pagos!: Table<PagoTarjeta, string>;
  vencimientos!: Table<VencimientoPeriodo, string>;

  constructor() {
    super('controlTarjetas');
    this.version(1).stores({
      tarjetas: 'id, nombre',
      periodos: 'id, tarjetaId, [anio+mes]',
      movimientos: 'id, tarjetaId, periodoId, fecha',
      planesMsi: 'id, tarjetaId',
      mensualidades: 'id, planId, periodoId',
      suscripciones: 'id, tarjetaId',
      pagos: 'id, tarjetaId, periodoId, fecha',
    });
    this.version(2).stores({ vencimientos: 'id, tarjetaId' });
    this.version(3).stores({ configuracionesCorte: 'id, tarjetaId, [tarjetaId+desdePeriodo]' });
    this.version(4).stores({ saldosIniciales: 'id, tarjetaId, periodoId, [tarjetaId+periodoId]' });
    this.version(5).stores({ confirmacionesCobro: 'id, suscripcionId, movimientoId' });
  }
}
export const db = new TarjetasDatabase();
