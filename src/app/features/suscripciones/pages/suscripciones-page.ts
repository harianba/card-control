import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
  FRECUENCIA_MENSUAL,
  Movimiento,
  Suscripcion,
  TarjetaCredito,
} from '../../../core/models';
import { SuscripcionesRepository } from '../../../core/repositories/suscripciones.repository';
import { TarjetasRepository } from '../../../core/repositories/tarjetas.repository';
import { DialogModule } from 'primeng/dialog';
import { ConfirmacionesCobrosRepository } from '../../../core/repositories/confirmaciones-cobros.repository';
import { ConfirmacionCobro, ConfirmacionCobroPersistida, idOcurrencia } from '../domain/confirmacion-cobros';
import { CobroProyectado } from '../domain/proyeccion-suscripciones';
import { ConfirmarCobroService } from '../services/confirmar-cobro.service';
import { ProximosCobros } from './proximos-cobros';
import { obtenerEstadoSuscripcion } from '../domain/estado-suscripcion';
import { SuscripcionForm, SuscripcionFormulario } from '../components/suscripcion-form';
import { CambioEstadoSolicitado, SuscripcionesTabla } from '../components/suscripciones-tabla';
import { ProgramacionSuscripcion } from '../domain/programacion-suscripcion';
import { VigenciaEstadoSuscripcion } from '../domain/vigencia-estado-suscripcion';
import { obtenerOcurrenciasPendientes } from '../domain/ocurrencias-pendientes';
import { db } from '../../../core/database';
import { CobrosPorConfirmar } from '../components/cobros-por-confirmar';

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
    SuscripcionForm,
    SuscripcionesTabla,
    CobrosPorConfirmar,
  ],
  providers: [MessageService],
  templateUrl: './suscripciones-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuscripcionesPage {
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
  protected readonly suscripcionEditando = computed(
    () => this.suscripciones().find(s => s.id === this.editandoId()) ?? null,
  );

  protected readonly programaciones = signal<ProgramacionSuscripcion[]>([]);

  protected readonly vigenciasEstado = signal<VigenciaEstadoSuscripcion[]>([]);

  protected readonly cobrosPendientes = computed(() =>
    obtenerOcurrenciasPendientes(
      this.programaciones(),
      this.vigenciasEstado(),
      this.confirmacionesPersistidas(),
      new Date().toLocaleDateString('en-CA'),
    ),
  );

  protected readonly confirmacionesPersistidas = signal<ConfirmacionCobroPersistida[]>([]);

  protected readonly frecuencias = [
    { label: 'Mensual', value: FRECUENCIA_MENSUAL.MENSUAL },
    { label: 'Anual', value: FRECUENCIA_MENSUAL.ANUAL },
  ];

  protected readonly estados = ESTADO_SUSCRIPCION;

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
      this.programaciones.set(await db.programacionesSuscripcion.toArray());
      this.vigenciasEstado.set(await db.vigenciasEstadoSuscripcion.toArray());
      this.confirmacionesPersistidas.set(await db.confirmacionesCobro.toArray());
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
  }

  protected cancelar(): void {
    this.editandoId.set(null);
  }

  protected async guardar(datos: SuscripcionFormulario): Promise<void> {
    if (this.guardando()) return;

    const id = this.editandoId();

    const anterior = id ? this.suscripciones().find(s => s.id === id) : undefined;

    const estado = anterior ? obtenerEstadoSuscripcion(anterior) : ESTADO_SUSCRIPCION.PENDIENTE;

    const suscripcion: Suscripcion = {
      ...datos,
      id: id ?? crypto.randomUUID(),
      estado,
      activa: estado === ESTADO_SUSCRIPCION.ACTIVA,
    };

    this.guardando.set(true);

    try {
      if (id) {
        await this.repo.actualizarSuscripcion(suscripcion);
      } else {
        await this.repo.guardarSuscripcion(suscripcion);
      }

      this.cancelar();
      await this.cargar();

      this.messages.add({
        severity: 'success',
        summary: id ? 'Suscripción actualizada' : 'Suscripción registrada',
        life: 4000,
      });
    } catch (e) {
      this.messages.add({
        severity: 'error',
        summary: 'No se pudo guardar',
        detail: e instanceof Error ? e.message : String(e),
        life: 6000,
      });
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

  protected mostrarErrorFormulario(mensaje: string): void {
    this.messages.add({
      severity: 'error',
      summary: 'Formulario inválido',
      detail: mensaje,
      life: 5000,
    });
  }

  protected solicitarCambioEstado(evento: CambioEstadoSolicitado): void {
    void this.cambiarEstado(evento.suscripcion, evento.nuevoEstado);
  }
}
