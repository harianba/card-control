import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import {
  ESTADO_SUSCRIPCION,
  EstadoSuscripcion,
  FrecuenciaMensual,
  Movimiento,
  Suscripcion,
  TarjetaCredito,
} from '../../../core/models';
import { FRECUENCIA_MENSUAL } from '../../../core/models';
import { SuscripcionesRepository } from '../../../core/repositories/suscripciones.repository';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';

function fechaLocalAISO(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

function fechaISOALocal(valor: string): Date {
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

import { DialogModule } from 'primeng/dialog';
import { ConfirmacionesCobrosRepository } from '../../../core/repositories/confirmaciones-cobros.repository';
import { ConfirmacionCobro, idOcurrencia } from '../domain/confirmacion-cobros';
import { CobroProyectado } from '../domain/proyeccion-suscripciones';
import { ConfirmarCobroService } from '../services/confirmar-cobro.service';
import { ProximosCobros } from './proximos-cobros';
import { obtenerEstadoSuscripcion, puedeTransicionar } from '../domain/estado-suscripcion';

@Component({
  selector: 'app-suscripciones-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    SelectModule,
    InputNumberModule,
    InputTextModule,
    DatePickerModule,
    ToastModule,
    ProximosCobros,
    DialogModule,
  ],
  providers: [MessageService],
  templateUrl: './suscripciones-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuscripcionesPage {
  private readonly fb = inject(FormBuilder);
  private readonly tarjetasRepo = inject(TarjetasRepository);
  private readonly repo = inject(SuscripcionesRepository);
  private readonly messages = inject(MessageService);
  private readonly confirmarCobroService = inject(ConfirmarCobroService);
  private readonly confirmacionesRepository = inject(ConfirmacionesCobrosRepository);

  protected readonly tarjetas = signal<TarjetaCredito[]>([]);
  protected readonly suscripciones = signal<Suscripcion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly editandoId = signal<string | null>(null);
  protected readonly confirmaciones = signal<ConfirmacionCobro[]>([]);
  protected readonly procesandoCobroId = signal<string | null>(null);
  protected readonly dialogoConciliacion = signal(false);
  protected readonly cobroPendiente = signal<CobroProyectado | null>(null);
  protected readonly coincidencias = signal<Movimiento[]>([]);
  protected readonly frecuencias = [
    { label: 'Mensual', value: FRECUENCIA_MENSUAL.MENSUAL },
    { label: 'Anual', value: FRECUENCIA_MENSUAL.ANUAL },
  ];

  protected readonly estados = ESTADO_SUSCRIPCION;

  protected readonly form = this.fb.group({
    tarjetaId: this.fb.nonNullable.control('', Validators.required),
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(120)]),
    monto: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    frecuencia: this.fb.nonNullable.control<FrecuenciaMensual>(FRECUENCIA_MENSUAL.MENSUAL),
    proximoCobro: this.fb.control<Date | null>(null, Validators.required),
  });

  constructor() {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      const [datos, suscripciones] = await Promise.all([
        this.tarjetasRepo.cargarTodo(),
        this.repo.obtenerSuscripciones(),
      ]);
      this.tarjetas.set(datos.tarjetas);
      this.suscripciones.set(suscripciones);
      await this.cargarConfirmaciones(suscripciones);
      this.error.set('');
    } catch (e) {
      this.error.set(String(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected editar(s: Suscripcion): void {
    this.editandoId.set(s.id);
    this.form.setValue({
      tarjetaId: s.tarjetaId,
      nombre: s.nombre,
      monto: s.montoCentavos / 100,
      frecuencia: s.frecuencia,
      proximoCobro: fechaISOALocal(s.proximoCobro),
    });
    this.form.controls.tarjetaId.disable();
  }

  protected cancelar(): void {
    this.editandoId.set(null);
    this.form.controls.tarjetaId.enable();
    this.form.reset({
      tarjetaId: '',
      nombre: '',
      monto: null,
      frecuencia: FRECUENCIA_MENSUAL.MENSUAL,
      proximoCobro: null,
    });
  }

  protected async guardar(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.guardando()) return;
    const v = this.form.getRawValue();
    if (
      v.monto === null ||
      !Number.isFinite(v.monto) ||
      !(v.proximoCobro instanceof Date) ||
      !Number.isFinite(v.proximoCobro.getTime())
    )
      return;
    const montoCentavos = Math.round(v.monto * 100);
    if (Math.abs(v.monto * 100 - montoCentavos) > 0.000001) {
      this.messages.add({ severity: 'error', summary: 'Importe invalido', detail: 'Solo se permiten dos decimales.' });
      return;
    }
    const id = this.editandoId();
    const anterior = id ? this.suscripciones().find(s => s.id === id) : undefined;
    const s: Suscripcion = {
      id: id ?? crypto.randomUUID(),
      tarjetaId: v.tarjetaId,
      nombre: v.nombre.trim(),
      montoCentavos,
      frecuencia: v.frecuencia,
      proximoCobro: fechaLocalAISO(v.proximoCobro),
      activa: anterior?.activa ?? true,
    };
    this.guardando.set(true);
    try {
      if (id) await this.repo.actualizarSuscripcion(s);
      else await this.repo.guardarSuscripcion(s);
      this.cancelar();
      await this.cargar();
      this.messages.add({ severity: 'success', summary: 'Suscripcion guardada' });
    } catch (e) {
      this.messages.add({ severity: 'error', summary: 'No se pudo guardar', detail: String(e) });
    } finally {
      this.guardando.set(false);
    }
  }

  protected async desactivar(s: Suscripcion): Promise<void> {
    if (this.guardando()) return;
    this.guardando.set(true);
    try {
      await this.repo.desactivarSuscripcion(s.id);
      await this.cargar();
      this.messages.add({ severity: 'success', summary: 'Suscripcion desactivada' });
    } catch (e) {
      this.messages.add({ severity: 'error', summary: 'No se pudo desactivar', detail: String(e) });
    } finally {
      this.guardando.set(false);
    }
  }

  protected moneda(centavos: number): string {
    return (centavos / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  private async cargarConfirmaciones(suscripciones: Suscripcion[]): Promise<void> {
    const resultados = await Promise.all(
      suscripciones.map(s => this.confirmacionesRepository.obtenerConfirmaciones(s.id)),
    );

    this.confirmaciones.set(
      resultados.flat().map(c => ({
        ocurrenciaId: c.id,
        movimientoId: c.movimientoId,
      })),
    );
  }

  protected async confirmarCobro(cobro: CobroProyectado): Promise<void> {
    if (this.procesandoCobroId()) return;

    const ocurrenciaId = idOcurrencia(cobro.suscripcionId, cobro.fecha);

    this.procesandoCobroId.set(ocurrenciaId);

    try {
      const suscripcion = this.suscripciones().find(s => s.id === cobro.suscripcionId);

      if (!suscripcion) {
        throw new Error('La suscripción no existe.');
      }

      const coincidencias = await this.confirmacionesRepository.buscarMovimientosCoincidentes(
        cobro.tarjetaId,
        cobro.fecha,
        cobro.montoCentavos,
        suscripcion.nombre,
      );

      if (coincidencias.length === 0) {
        await this.registrarNuevoCobro(cobro);
        return;
      }

      this.coincidencias.set(coincidencias);
      this.cobroPendiente.set(cobro);
      this.dialogoConciliacion.set(true);
    } catch (e) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo consultar el cobro',
        detail: e instanceof Error ? e.message : String(e),
        life: 6000,
      });
    } finally {
      this.procesandoCobroId.set(null);
    }
  }

  private async registrarNuevoCobro(cobro: CobroProyectado): Promise<void> {
    const ocurrenciaId = idOcurrencia(cobro.suscripcionId, cobro.fecha);

    if (this.procesandoCobroId()) return;

    this.procesandoCobroId.set(ocurrenciaId);

    try {
      const resultado = await this.confirmarCobroService.confirmar(cobro);

      await this.cargarConfirmaciones(this.suscripciones());

      this.messages.add({
        severity: 'success',
        summary: 'Cobro confirmado',
        detail: `Movimiento registrado en el periodo ${resultado.mes}/${resultado.anio}.`,
        life: 4500,
      });

      this.cerrarConciliacion();
    } catch (e) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo confirmar el cobro',
        detail: e instanceof Error ? e.message : String(e),
        life: 6000,
      });
    } finally {
      this.procesandoCobroId.set(null);
    }
  }

  protected async vincularCompra(movimientoId: string): Promise<void> {
    const cobro = this.cobroPendiente();

    if (!cobro || this.procesandoCobroId()) return;

    const ocurrenciaId = idOcurrencia(cobro.suscripcionId, cobro.fecha);

    this.procesandoCobroId.set(ocurrenciaId);

    try {
      await this.confirmacionesRepository.vincularMovimientoExistente(cobro.suscripcionId, cobro.fecha, movimientoId);

      await this.cargarConfirmaciones(this.suscripciones());

      this.messages.add({
        severity: 'success',
        summary: 'Compra vinculada',
        detail: 'El cobro se confirmó sin registrar otro movimiento.',
        life: 4500,
      });

      this.cerrarConciliacion();
    } catch (e) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo vincular la compra',
        detail: e instanceof Error ? e.message : String(e),
        life: 6000,
      });
    } finally {
      this.procesandoCobroId.set(null);
    }
  }

  protected cerrarConciliacion(): void {
    if (this.procesandoCobroId()) return;

    this.dialogoConciliacion.set(false);
    this.cobroPendiente.set(null);
    this.coincidencias.set([]);
  }

  protected confirmarComoNuevo(): void {
    const cobro = this.cobroPendiente();

    if (!cobro || this.procesandoCobroId()) return;

    void this.registrarNuevoCobro(cobro);
  }

  protected estado(s: Suscripcion): EstadoSuscripcion {
    return obtenerEstadoSuscripcion(s);
  }

  protected puedeCambiar(s: Suscripcion, nuevoEstado: EstadoSuscripcion): boolean {
    return puedeTransicionar(this.estado(s), nuevoEstado);
  }

  protected async cambiarEstado(s: Suscripcion, nuevoEstado: EstadoSuscripcion): Promise<void> {
    if (this.guardando()) return;

    this.guardando.set(true);

    try {
      await this.repo.cambiarEstado(s.id, nuevoEstado);

      await this.cargar();

      this.messages.add({
        severity: 'success',
        summary: 'Estado actualizado',
        detail: `${s.nombre}: ${nuevoEstado}`,
        life: 4000,
      });
    } catch (e) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo cambiar el estado',
        detail: e instanceof Error ? e.message : String(e),
        life: 6000,
      });
    } finally {
      this.guardando.set(false);
    }
  }
}
