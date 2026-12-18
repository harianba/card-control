import { inject, Injectable } from '@angular/core';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { centavos } from '../../../core/calculos';

export interface RegistrarPago {
  periodoId: string;
  tarjetaId: string;
  monto: number;
}

@Injectable({ providedIn: 'root' })
export class PagosService {
  private readonly repository = inject(TarjetasRepository);

  async registrar(datos: RegistrarPago): Promise<void> {
    if (!datos.periodoId || !datos.tarjetaId || !Number.isFinite(datos.monto) || datos.monto <= 0) {
      throw new Error('Selecciona un periodo y captura un pago mayor a cero.');
    }
    const montoCentavos = centavos(datos.monto);
    if (!Number.isSafeInteger(montoCentavos) || montoCentavos <= 0) {
      throw new Error('El importe no es valido.');
    }
    const fecha = new Date();
    const hoy = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
    await this.repository.guardarPago({
      id: crypto.randomUUID(),
      tarjetaId: datos.tarjetaId,
      periodoId: datos.periodoId,
      fecha: hoy,
      montoCentavos,
    });
  }
}
