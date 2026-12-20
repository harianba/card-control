import { inject, Injectable } from '@angular/core';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { TarjetaFormulario } from '../components/tarjeta-form';

@Injectable({ providedIn: 'root' })
export class TarjetasService {
  async programarCorte(tarjetaId: string, desdePeriodo: string, diaCorte: number): Promise<void> {
    if (
      !tarjetaId.trim() ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(desdePeriodo) ||
      !Number.isInteger(diaCorte) ||
      diaCorte < 1 ||
      diaCorte > 31
    ) {
      throw new Error('Configuración de corte inválida.');
    }
    const hoy = new Date();
    const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    if (desdePeriodo <= mesActual) throw new Error('La vigencia debe comenzar en un mes futuro.');
    await this.repository.programarCorte(tarjetaId, desdePeriodo, diaCorte);
  }

  async guardarAdministracion(
    id: string,
    datos: { nombre: string; banco: string; color: string; activa: boolean },
  ): Promise<void> {
    const nombre = datos.nombre.trim();
    const banco = datos.banco.trim();
    if (
      !id.trim() ||
      !nombre ||
      nombre.length > 80 ||
      !banco ||
      banco.length > 80 ||
      !/^#[0-9a-fA-F]{6}$/.test(datos.color) ||
      typeof datos.activa !== 'boolean'
    ) {
      throw new Error('Revisa nombre, banco, color y estado de la tarjeta.');
    }
    await this.repository.guardarAdministracion(id, {
      nombre,
      banco,
      color: datos.color,
      activa: datos.activa,
    });
  }

  async configurarVencimiento(
    tarjetaId: string,
    periodoId: string,
    fechaCorte: string,
    fechaLimitePago: string,
  ): Promise<void> {
    const valida = (valor: string): boolean => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
      const fecha = new Date(`${valor}T00:00:00Z`);
      return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
    };
    if (
      !tarjetaId ||
      !periodoId.startsWith(`${tarjetaId}-`) ||
      !valida(fechaCorte) ||
      !valida(fechaLimitePago) ||
      fechaLimitePago <= fechaCorte
    ) {
      throw new Error('La fecha límite debe ser válida y posterior al corte.');
    }
    await this.repository.guardarVencimiento(tarjetaId, periodoId, fechaLimitePago);
  }

  async actualizarDatos(id: string, datos: { nombre: string; banco: string; color: string }): Promise<void> {
    const nombre = datos.nombre.trim();
    const banco = datos.banco.trim();
    if (
      !id.trim() ||
      !nombre ||
      nombre.length > 80 ||
      !banco ||
      banco.length > 80 ||
      !/^#[0-9a-fA-F]{6}$/.test(datos.color)
    ) {
      throw new Error('Revisa nombre, banco y color de la tarjeta.');
    }
    await this.repository.actualizarDatosTarjeta(id, { nombre, banco, color: datos.color });
  }

  async cambiarEstado(id: string, activa: boolean): Promise<void> {
    if (!id.trim()) throw new Error('Identificador de tarjeta inválido.');
    await this.repository.cambiarEstadoTarjeta(id, activa);
  }

  private readonly repository = inject(TarjetasRepository);
  async registrar(datos: TarjetaFormulario): Promise<void> {
    if (
      !datos.nombre.trim() ||
      !datos.banco.trim() ||
      !Number.isInteger(datos.diaCorte) ||
      datos.diaCorte < 1 ||
      datos.diaCorte > 31 ||
      !Number.isInteger(datos.diasParaPago) ||
      datos.diasParaPago < 0 ||
      datos.diasParaPago > 90 ||
      !/^#[0-9a-fA-F]{6}$/.test(datos.color)
    ) {
      throw new Error('Revisa los datos de la tarjeta.');
    }
    await this.repository.guardarTarjeta({
      id: crypto.randomUUID(),
      nombre: datos.nombre.trim(),
      banco: datos.banco.trim(),
      color: datos.color,
      diaCorte: datos.diaCorte,
      diasParaPago: datos.diasParaPago,
      activa: true,
    });
  }
}
