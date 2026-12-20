import { inject, Injectable } from '@angular/core';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { centavos, generarMensualidades } from '../../../core/calculos';
import { PlanMSI, TarjetaCredito } from '../../../core/models';
import { CompraFormulario } from '../../dashboard/components/compra-form';
import { crearPeriodoVigente, periodoDeFechaVigente } from '../../../core/cortes-vigentes';

export interface RegistroRealizado {
  anio: number;
  mes: number;
  tipo: 'COMPRA' | 'MSI';
}

@Injectable({ providedIn: 'root' })
export class MovimientosService {
  private readonly repository = inject(TarjetasRepository);

  async registrar(datos: CompraFormulario, tarjetas: TarjetaCredito[]): Promise<RegistroRealizado> {
    const tarjeta = tarjetas.find(t => t.id === datos.tarjetaId && t.activa);
    if (
      !tarjeta ||
      !datos.establecimiento.trim() ||
      !Number.isFinite(datos.monto) ||
      datos.monto <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha)
    ) {
      throw new Error('Selecciona tarjeta, fecha, establecimiento y monto válido');
    }
    const reglas = await this.repository.obtenerConfiguracionesCorte(tarjeta.id);
    const periodo = periodoDeFechaVigente(tarjeta, datos.fecha, reglas);
    if (datos.tipo === 'COMPRA') {
      await this.repository.guardarMovimiento({
        id: crypto.randomUUID(),
        tarjetaId: tarjeta.id,
        periodoId: periodo.id,
        tipo: 'COMPRA',
        establecimiento: datos.establecimiento.trim(),
        montoCentavos: centavos(datos.monto),
        fecha: datos.fecha,
      });
    } else {
      if (!Number.isInteger(datos.plazo) || datos.plazo < 1 || datos.plazo > 120) {
        throw new Error('Plazo MSI inválido');
      }
      const periodos = Array.from({ length: datos.plazo }, (_, i) => {
        const fecha = new Date(Date.UTC(periodo.anio, periodo.mes - 1 + i, 1));
        return crearPeriodoVigente(tarjeta, fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, reglas);
      });
      const plan: PlanMSI = {
        id: crypto.randomUUID(),
        tarjetaId: tarjeta.id,
        establecimiento: datos.establecimiento.trim(),
        montoCentavos: centavos(datos.monto),
        numeroMeses: datos.plazo,
        fechaCompra: datos.fecha,
        primerPeriodoId: periodo.id,
      };
      await this.repository.guardarPlan(plan, generarMensualidades(plan, periodos));
    }
    return { anio: periodo.anio, mes: periodo.mes, tipo: datos.tipo };
  }
}
