import { Component, computed, inject, signal } from '@angular/core';
import { HorariosService } from '../../core/services/horarios.service';
import { Laboratorio } from '../../core/services/laboratorios.service';
import { EstadoReserva, ReservaItem, ReservasService } from '../../core/services/reservas.service';

@Component({
  selector: 'app-gestion-reservas',
  standalone: true,
  templateUrl: './gestion-reservas.html',
  styleUrl: './gestion-reservas.css'
})
export class GestionReservasAdminPage {
  private readonly reservasService = inject(ReservasService);
  private readonly horariosService = inject(HorariosService);

  readonly laboratorios = signal<Laboratorio[]>([]);
  readonly reservas = signal<ReservaItem[]>([]);
  readonly filtroEstado = signal<string>('P');
  readonly filtroLab = signal<string>('');

  readonly reservaEnRevision = signal<ReservaItem | null>(null);
  readonly mensajeResolucion = signal<string>('');

  readonly mensaje = signal<string>('');
  readonly esError = signal<boolean>(false);

  readonly totalPendientes = computed(
    () => this.reservas().filter((r) => r.res_estado === 'P').length
  );

  constructor() {
    this.cargarLaboratorios();
    this.cargarReservas();
  }

  cargarLaboratorios(): void {
    this.horariosService.listarLaboratorios().subscribe({
      next: (res) => this.laboratorios.set(res.laboratorios ?? []),
      error: () => {}
    });
  }

  cargarReservas(): void {
    const estado = this.filtroEstado() || undefined;
    const labCodigo = this.filtroLab() ? Number(this.filtroLab()) : undefined;

    this.reservasService.listarReservas({ estado, lab_codigo: labCodigo }).subscribe({
      next: (res) => this.reservas.set(res.reservas ?? []),
      error: (err) => this.notificar(err.error?.mensaje ?? 'Error al cargar las reservas.', true)
    });
  }

  abrirRevision(reserva: ReservaItem): void {
    this.reservaEnRevision.set(reserva);
    this.mensajeResolucion.set('');
    this.mensaje.set('');
  }

  cerrarRevision(): void {
    this.reservaEnRevision.set(null);
    this.mensajeResolucion.set('');
  }

  procesarSolicitud(decision: 'A' | 'R'): void {
    const reserva = this.reservaEnRevision();
    if (!reserva) return;

    const texto = this.mensajeResolucion().trim();
    if (decision === 'R' && !texto) {
      this.notificar('Debe ingresar un mensaje explicando el motivo del rechazo.', true);
      return;
    }

    this.reservasService.resolverReserva(reserva.res_codigo, decision, texto).subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        this.cerrarRevision();
        this.cargarReservas();
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo resolver la solicitud.', true)
    });
  }

  cancelarReservaAdmin(resCodigo: number): void {
    this.reservasService.cancelarReserva(resCodigo).subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        this.cargarReservas();
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo cancelar la reserva.', true)
    });
  }

  etiquetaEstado(estado: EstadoReserva): string {
    const map: Record<EstadoReserva, string> = {
      P: 'Pendiente',
      A: 'Aprobada',
      R: 'Rechazada',
      C: 'Cancelada',
      F: 'Finalizada'
    };
    return map[estado];
  }

  private notificar(texto: string, error: boolean): void {
    this.mensaje.set(texto);
    this.esError.set(error);
  }
}