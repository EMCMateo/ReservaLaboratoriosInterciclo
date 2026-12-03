import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { FranjaDisponibilidad, HorariosService } from '../../core/services/horarios.service';
import { Laboratorio, laboratorioImagenSrc, usarImagenAlternativa } from '../../core/services/laboratorios.service';
import {
  AsignaturaItem,
  CrearReservaInput,
  EquipoDisponibleItem,
  EstadoReserva,
  ReservaItem,
  ReservasService
} from '../../core/services/reservas.service';

@Component({
  selector: 'app-reservas-usuario',
  standalone: true,
  templateUrl: './reservas-usuario.html',
  styleUrl: './reservas-usuario.css'
})
export class ReservasUsuarioPage {
  private readonly reservasService = inject(ReservasService);
  private readonly horariosService = inject(HorariosService);
  private readonly authService = inject(AuthService);

  readonly rolActual = computed(() => this.authService.usuarioActual()?.usu_rol ?? 'E');
  readonly esDocente = computed(() => this.rolActual() === 'D');
  readonly esEstudiante = computed(() => this.rolActual() === 'E');

  readonly laboratorios = signal<Laboratorio[]>([]);
  readonly asignaturas = signal<AsignaturaItem[]>([]);
  readonly franjasDelDia = signal<FranjaDisponibilidad[]>([]);
  readonly equiposDisponibles = signal<EquipoDisponibleItem[]>([]);
  readonly misReservas = signal<ReservaItem[]>([]);

  // Campos del formulario
  readonly labSeleccionado = signal<number | null>(null);
  readonly laboratorioSeleccionado = computed(() => this.laboratorios().find((lab) => lab.lab_codigo === this.labSeleccionado()) ?? null);
  readonly fechaSeleccionada = signal<string>(this.obtenerFechaHoyLocal());
  readonly franjaSeleccionadaId = signal<number | null>(null);
  readonly asignaturaSeleccionada = signal<number | null>(null);
  readonly equipoSeleccionado = signal<number | null>(null);
  readonly motivo = signal<string>('');

  readonly cargando = signal<boolean>(false);
  readonly mensaje = signal<string>('');
  readonly esError = signal<boolean>(false);

  readonly franjaActual = computed(() =>
    this.franjasDelDia().find((f) => f.fra_codigo === this.franjaSeleccionadaId()) ?? null
  );

  imagenSrc(foto: string | null): string { return laboratorioImagenSrc(foto); }
  manejarErrorImagen(event: Event): void { usarImagenAlternativa(event); }

  constructor() {
    this.inicializarDatos();
  }

  inicializarDatos(): void {
    this.horariosService.listarLaboratorios().subscribe({
      next: (res) => {
        const disponibles = (res.laboratorios ?? []).filter((l) => l.lab_estado === 'D');
        this.laboratorios.set(disponibles);
        if (disponibles.length > 0) {
          this.labSeleccionado.set(disponibles[0].lab_codigo);
          this.cargarFranjasDelDia();
        }
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudieron cargar los laboratorios.', true)
    });

    if (this.esDocente()) {
      this.reservasService.listarAsignaturas().subscribe({
        next: (res) => {
          const lista = res.asignaturas ?? [];
          this.asignaturas.set(lista);
          if (lista.length > 0) {
            this.asignaturaSeleccionada.set(lista[0].asg_codigo);
          }
        },
        error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudieron cargar las asignaturas.', true)
      });
    }

    this.cargarMisReservas();
  }

  onCambiarLaboratorio(valor: string): void {
    const id = Number(valor);
    if (!id) return;
    this.labSeleccionado.set(id);
    this.cargarFranjasDelDia();
  }

  onCambiarFecha(fecha: string): void {
    if (!fecha) return;
    this.fechaSeleccionada.set(fecha);
    this.cargarFranjasDelDia();
  }

  onCambiarFranja(valor: string): void {
    const fraId = Number(valor);
    this.franjaSeleccionadaId.set(fraId || null);
    if (this.esEstudiante()) {
      this.cargarEquiposDisponibles();
    }
  }

  cargarFranjasDelDia(): void {
    const labId = this.labSeleccionado();
    const fecha = this.fechaSeleccionada();
    if (!labId || !fecha) return;

    this.horariosService.obtenerDisponibilidadSemanal(labId, fecha).subscribe({
      next: (res) => {
        const diaEncontrado = (res.calendario ?? []).find((d) => d.fecha === fecha);
        const franjas = diaEncontrado?.franjas ?? [];
        this.franjasDelDia.set(franjas);

        const primeraHabilitada = franjas.find(
          (f) => f.estado === 'LIBRE' || (this.esEstudiante() && f.estado === 'PARCIAL')
        );
        this.franjaSeleccionadaId.set(primeraHabilitada ? primeraHabilitada.fra_codigo : null);

        if (this.esEstudiante()) {
          this.cargarEquiposDisponibles();
        }
      },
      error: (err) => {
        this.franjasDelDia.set([]);
        this.franjaSeleccionadaId.set(null);
        this.notificar(err.error?.mensaje ?? 'Error al consultar franjas disponibles.', true);
      }
    });
  }

  cargarEquiposDisponibles(): void {
    const labId = this.labSeleccionado();
    const fecha = this.fechaSeleccionada();
    const franja = this.franjaActual();

    if (!labId || !fecha || !franja) {
      this.equiposDisponibles.set([]);
      this.equipoSeleccionado.set(null);
      return;
    }

    this.reservasService
      .listarEquiposDisponibles(labId, fecha, franja.fra_hora_inicio, franja.fra_hora_fin)
      .subscribe({
        next: (res) => {
          const equipos = res.equipos ?? [];
          this.equiposDisponibles.set(equipos);
          const primerLibre = equipos.find((e) => e.disponible === 1);
          this.equipoSeleccionado.set(primerLibre ? primerLibre.equ_id : null);
        },
        error: () => {
          this.equiposDisponibles.set([]);
          this.equipoSeleccionado.set(null);
        }
      });
  }

  cargarMisReservas(): void {
    this.reservasService.listarReservas().subscribe({
      next: (res) => this.misReservas.set(res.reservas ?? []),
      error: (err) => this.notificar(err.error?.mensaje ?? 'Error al cargar tus reservas.', true)
    });
  }

  enviarReserva(): void {
    const labId = this.labSeleccionado();
    const fecha = this.fechaSeleccionada();
    const franja = this.franjaActual();

    if (!labId || !fecha || !franja) {
      this.notificar('Selecciona un laboratorio, fecha y franja horaria disponible.', true);
      return;
    }

    const payload: CrearReservaInput = {
      LAB_LABORATORIOS_lab_codigo: labId,
      res_fecha: fecha,
      res_hora_inicio: franja.fra_hora_inicio,
      res_hora_fin: franja.fra_hora_fin,
      res_motivo: this.motivo().trim()
    };

    if (this.esDocente()) {
      const asgId = this.asignaturaSeleccionada();
      if (!asgId) {
        this.notificar('Selecciona una asignatura para la reserva del laboratorio.', true);
        return;
      }
      if (!payload.res_motivo) {
        this.notificar('Ingresa el motivo o actividad académica.', true);
        return;
      }
      payload.LAB_ASIGNATURAS_asg_codigo = asgId;
    } else {
      const equId = this.equipoSeleccionado();
      if (!equId) {
        this.notificar('Selecciona un puesto/equipo disponible.', true);
        return;
      }
      payload.LAB_EQUIPOS_equ_id = equId;
    }

    this.cargando.set(true);
    this.reservasService.crearReserva(payload).subscribe({
      next: (res) => {
        this.cargando.set(false);
        this.notificar(res.mensaje, false);
        this.motivo.set('');
        this.cargarMisReservas();
        this.cargarFranjasDelDia();
      },
      error: (err) => {
        this.cargando.set(false);
        this.notificar(err.error?.mensaje ?? 'No se pudo registrar la reserva.', true);
      }
    });
  }

  cancelar(resCodigo: number): void {
    this.reservasService.cancelarReserva(resCodigo).subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        this.cargarMisReservas();
        this.cargarFranjasDelDia();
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

  private obtenerFechaHoyLocal(): string {
    const ahora = new Date();
    const offsetMs = ahora.getTimezoneOffset() * 60000;
    return new Date(ahora.getTime() - offsetMs).toISOString().slice(0, 10);
  }
}
