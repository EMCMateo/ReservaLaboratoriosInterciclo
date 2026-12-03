import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {
  DiaCalendario,
  DisponibilidadSemanalResponse,
  EstadoFranjaCalendario,
  HorariosService,
  TipoBloqueo
} from '../../core/services/horarios.service';
import { Laboratorio, laboratorioImagenSrc, usarImagenAlternativa } from '../../core/services/laboratorios.service';

@Component({
  selector: 'app-calendario-semanal',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './calendario-semanal.html',
  styleUrl: './calendario-semanal.css'
})
export class CalendarioSemanalPage {
  private readonly horariosService = inject(HorariosService);
  private readonly authService = inject(AuthService);

  readonly laboratorios = signal<Laboratorio[]>([]);
  readonly labSeleccionado = signal<number | null>(null);
  readonly laboratorioSeleccionado = computed(() => this.laboratorios().find((lab) => lab.lab_codigo === this.labSeleccionado()) ?? null);
  readonly fechaReferencia = signal<string>(this.obtenerFechaHoyLocal());
  readonly disponibilidad = signal<DisponibilidadSemanalResponse | null>(null);
  readonly cargando = signal<boolean>(false);
  readonly mensajeError = signal<string>('');

  readonly esAdmin = computed(() => this.authService.usuarioActual()?.usu_rol === 'A');
  readonly diasCalendario = computed<DiaCalendario[]>(() => this.disponibilidad()?.calendario ?? []);

  imagenSrc(foto: string | null): string { return laboratorioImagenSrc(foto); }
  manejarErrorImagen(event: Event): void { usarImagenAlternativa(event); }

  constructor() {
    this.cargarLaboratorios();
  }

  cargarLaboratorios(): void {
    this.horariosService.listarLaboratorios().subscribe({
      next: (res) => {
        const lista = res.laboratorios ?? [];
        this.laboratorios.set(lista);
        if (lista.length > 0 && this.labSeleccionado() === null) {
          this.labSeleccionado.set(lista[0].lab_codigo);
          this.consultarDisponibilidad();
        }
      },
      error: (err) => {
        this.mensajeError.set(err.error?.mensaje ?? 'No se pudieron cargar los laboratorios.');
      }
    });
  }

  onCambiarLaboratorio(valor: string): void {
    const id = Number(valor);
    if (!id) return;
    this.labSeleccionado.set(id);
    this.consultarDisponibilidad();
  }

  onCambiarFecha(fecha: string): void {
    if (!fecha) return;
    this.fechaReferencia.set(fecha);
    this.consultarDisponibilidad();
  }

  cambiarSemana(diasDelta: number): void {
    const [anio, mes, dia] = this.fechaReferencia().split('-').map(Number);
    const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
    fechaUtc.setUTCDate(fechaUtc.getUTCDate() + diasDelta);
    this.fechaReferencia.set(fechaUtc.toISOString().slice(0, 10));
    this.consultarDisponibilidad();
  }

  irASemanaActual(): void {
    this.fechaReferencia.set(this.obtenerFechaHoyLocal());
    this.consultarDisponibilidad();
  }

  consultarDisponibilidad(): void {
    const labId = this.labSeleccionado();
    if (!labId) return;

    this.cargando.set(true);
    this.mensajeError.set('');

    this.horariosService.obtenerDisponibilidadSemanal(labId, this.fechaReferencia()).subscribe({
      next: (res) => {
        this.disponibilidad.set(res);
        this.cargando.set(false);
      },
      error: (err) => {
        this.disponibilidad.set(null);
        this.cargando.set(false);
        this.mensajeError.set(err.error?.mensaje ?? 'Error al consultar la disponibilidad semanal.');
      }
    });
  }

  etiquetaEstado(estado: EstadoFranjaCalendario): string {
    const etiquetas: Record<EstadoFranjaCalendario, string> = {
      LIBRE: 'Libre',
      PARCIAL: 'Cupos parciales',
      PENDIENTE: 'Pendiente aprobación',
      RESERVADA: 'Reservada',
      BLOQUEADO: 'Bloqueada'
    };
    return etiquetas[estado];
  }

  etiquetaTipoBloqueo(tipo?: TipoBloqueo): string {
    if (tipo === 'C') return 'Clase fija';
    if (tipo === 'M') return 'Mantenimiento';
    if (tipo === 'F') return 'Feriado';
    return 'Bloqueo';
  }

  private obtenerFechaHoyLocal(): string {
    const ahora = new Date();
    const offsetMs = ahora.getTimezoneOffset() * 60000;
    return new Date(ahora.getTime() - offsetMs).toISOString().slice(0, 10);
  }
}
