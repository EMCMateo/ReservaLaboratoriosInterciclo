import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BloqueoHorario,
  FranjaHoraria,
  HorariosService,
  TipoBloqueo
} from '../../core/services/horarios.service';
import { Laboratorio, LaboratoriosService } from '../../core/services/laboratorios.service';

@Component({
  selector: 'app-gestion-horarios',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './gestion-horarios.html',
  styleUrl: './gestion-horarios.css'
})
export class GestionHorariosPage {
  private readonly horariosService = inject(HorariosService);
  private readonly laboratoriosService = inject(LaboratoriosService);

  readonly diasSemana = [
    { valor: 1, nombre: 'Lunes' },
    { valor: 2, nombre: 'Martes' },
    { valor: 3, nombre: 'Miércoles' },
    { valor: 4, nombre: 'Jueves' },
    { valor: 5, nombre: 'Viernes' },
    { valor: 6, nombre: 'Sábado' },
    { valor: 7, nombre: 'Domingo' }
  ];

  readonly laboratorios = signal<Laboratorio[]>([]);
  readonly labSeleccionado = signal<number | null>(null);
  readonly franjas = signal<FranjaHoraria[]>([]);
  readonly bloqueos = signal<BloqueoHorario[]>([]);

  readonly mensaje = signal<string>('');
  readonly esError = signal<boolean>(false);

  // Formulario de Franja Horaria
  readonly editFranjaId = signal<number | null>(null);
  readonly fraDiaSemana = signal<number>(1);
  readonly fraHoraInicio = signal<string>('07:00');
  readonly fraHoraFin = signal<string>('09:00');

  // Formulario de Bloqueo
  readonly bloFecha = signal<string>('');
  readonly bloHoraInicio = signal<string>('07:00');
  readonly bloHoraFin = signal<string>('09:00');
  readonly bloTipo = signal<TipoBloqueo>('C');
  readonly bloMotivo = signal<string>('');

  constructor() {
    this.cargarLaboratorios();
  }

  cargarLaboratorios(): void {
    this.laboratoriosService.listar().subscribe({
      next: (res) => {
        const lista = res.laboratorios ?? [];
        this.laboratorios.set(lista);
        if (lista.length > 0 && this.labSeleccionado() === null) {
          this.labSeleccionado.set(lista[0].lab_codigo);
          this.cargarDatosLaboratorio();
        }
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'Error al cargar laboratorios.', true)
    });
  }

  onCambiarLaboratorio(valor: string): void {
    const id = Number(valor);
    if (!id) return;
    this.labSeleccionado.set(id);
    this.cancelarEdicionFranja();
    this.mensaje.set('');
    this.cargarDatosLaboratorio();
  }

  cargarDatosLaboratorio(): void {
    const labId = this.labSeleccionado();
    if (!labId) return;

    this.horariosService.listarFranjas(labId).subscribe({
      next: (res) => this.franjas.set(res.franjas ?? []),
      error: (err) => this.notificar(err.error?.mensaje ?? 'Error al cargar franjas.', true)
    });

    this.horariosService.listarBloqueos(labId).subscribe({
      next: (res) => this.bloqueos.set(res.bloqueos ?? []),
      error: (err) => this.notificar(err.error?.mensaje ?? 'Error al cargar bloqueos.', true)
    });
  }

  // ==================== CRUD FRANJAS ====================

  seleccionarFranja(franja: FranjaHoraria): void {
    this.editFranjaId.set(franja.fra_codigo);
    this.fraDiaSemana.set(franja.fra_dia_semana);
    this.fraHoraInicio.set(franja.fra_hora_inicio);
    this.fraHoraFin.set(franja.fra_hora_fin);
    this.mensaje.set('');
  }

  cancelarEdicionFranja(): void {
    this.editFranjaId.set(null);
    this.fraDiaSemana.set(1);
    this.fraHoraInicio.set('07:00');
    this.fraHoraFin.set('09:00');
  }

  guardarFranja(): void {
    const labId = this.labSeleccionado();
    if (!labId) return;

    const idEdicion = this.editFranjaId();
    const request = idEdicion
      ? this.horariosService.actualizarFranja(idEdicion, {
          fra_dia_semana: Number(this.fraDiaSemana()),
          fra_hora_inicio: this.fraHoraInicio(),
          fra_hora_fin: this.fraHoraFin()
        })
      : this.horariosService.crearFranja({
          LAB_LABORATORIOS_lab_codigo: labId,
          fra_dia_semana: Number(this.fraDiaSemana()),
          fra_hora_inicio: this.fraHoraInicio(),
          fra_hora_fin: this.fraHoraFin()
        });

    request.subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        this.cancelarEdicionFranja();
        this.cargarDatosLaboratorio();
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo guardar la franja.', true)
    });
  }

  eliminarFranja(id: number): void {
    this.horariosService.eliminarFranja(id).subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        if (this.editFranjaId() === id) {
          this.cancelarEdicionFranja();
        }
        this.cargarDatosLaboratorio();
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo eliminar la franja.', true)
    });
  }

  // ==================== CRUD BLOQUEOS ====================

  registrarBloqueo(): void {
    const labId = this.labSeleccionado();
    if (!labId) return;

    this.horariosService
      .crearBloqueo({
        LAB_LABORATORIOS_lab_codigo: labId,
        blo_fecha: this.bloFecha(),
        blo_hora_inicio: this.bloHoraInicio(),
        blo_hora_fin: this.bloHoraFin(),
        blo_tipo: this.bloTipo(),
        blo_motivo: this.bloMotivo().trim()
      })
      .subscribe({
        next: (res) => {
          this.notificar(res.mensaje, false);
          this.bloMotivo.set('');
          this.cargarDatosLaboratorio();
        },
        error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo registrar el bloqueo.', true)
      });
  }

  eliminarBloqueo(id: number): void {
    this.horariosService.eliminarBloqueo(id).subscribe({
      next: (res) => {
        this.notificar(res.mensaje, false);
        this.cargarDatosLaboratorio();
      },
      error: (err) => this.notificar(err.error?.mensaje ?? 'No se pudo eliminar el bloqueo.', true)
    });
  }

  nombreDia(dia: number): string {
    return this.diasSemana.find((d) => d.valor === dia)?.nombre ?? `Día ${dia}`;
  }

  nombreTipoBloqueo(tipo: TipoBloqueo): string {
    if (tipo === 'C') return 'Clase fija';
    if (tipo === 'M') return 'Mantenimiento';
    return 'Feriado';
  }

  private notificar(texto: string, error: boolean): void {
    this.mensaje.set(texto);
    this.esError.set(error);
  }
}