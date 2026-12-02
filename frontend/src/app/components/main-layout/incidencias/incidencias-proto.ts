import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IncidenciaItem,
  IncidenciasService,
  PrioridadIncidencia
} from '../../../core/services/incidencias.service';

@Component({
  selector: 'app-incidencias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './incidencias-proto.html',
  styleUrl: './incidencias-proto.css'
})
export class IncidenciasProto implements OnInit {
  private readonly incidenciasService = inject(IncidenciasService);

  readonly incidencias = signal<IncidenciaItem[]>([]);
  readonly cargando = signal(false);
  readonly enviando = signal(false);
  readonly mensajeExito = signal<string | null>(null);
  readonly mensajeError = signal<string | null>(null);

  // Formulario nueva incidencia
  equipoId = '';
  prioridad: PrioridadIncidencia = 'M';
  descripcion = '';

  // Filtros
  filtroPrioridad = '';
  filtroEquipoId = '';

  // Edición inline
  editandoId = signal<number | null>(null);
  editDescripcion = '';
  editPrioridad: PrioridadIncidencia = 'M';

  ngOnInit(): void {
    this.cargarIncidencias();
  }

  cargarIncidencias(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);

    const eqNum = Number(this.filtroEquipoId);
    const filtros = {
      prioridad: this.filtroPrioridad || undefined,
      equ_id: eqNum > 0 ? eqNum : undefined
    };

    this.incidenciasService.listarIncidencias(filtros).subscribe({
      next: (res) => {
        this.incidencias.set(res.incidencias || []);
        this.cargando.set(false);
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.mensaje || 'No se pudieron cargar las incidencias.');
        this.cargando.set(false);
      }
    });
  }

  registrarIncidencia(): void {
    this.mensajeExito.set(null);
    this.mensajeError.set(null);

    const equIdNum = Number(this.equipoId);
    const descLimpia = this.descripcion.trim();

    if (!Number.isInteger(equIdNum) || equIdNum <= 0 || !descLimpia) {
      this.mensajeError.set('Ingresa un ID de equipo válido y una descripción.');
      return;
    }

    this.enviando.set(true);
    this.incidenciasService
      .crearIncidencia({
        LAB_EQUIPOS_equ_id: equIdNum,
        inc_prioridad: this.prioridad,
        inc_descripcion: descLimpia
      })
      .subscribe({
        next: (res) => {
          this.mensajeExito.set(res.mensaje || 'Incidencia registrada correctamente.');
          this.equipoId = '';
          this.descripcion = '';
          this.prioridad = 'M';
          this.enviando.set(false);
          this.cargarIncidencias();
        },
        error: (err) => {
          this.mensajeError.set(err?.error?.mensaje || 'Error al registrar la incidencia.');
          this.enviando.set(false);
        }
      });
  }

  iniciarEdicion(item: IncidenciaItem): void {
    this.editandoId.set(item.inc_codigo);
    this.editDescripcion = item.inc_descripcion;
    this.editPrioridad = item.inc_prioridad;
    this.mensajeError.set(null);
    this.mensajeExito.set(null);
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
  }

  guardarEdicion(id: number): void {
    const descLimpia = this.editDescripcion.trim();
    if (!descLimpia) {
      this.mensajeError.set('La descripción no puede estar vacía.');
      return;
    }

    this.incidenciasService
      .actualizarIncidencia(id, {
        inc_descripcion: descLimpia,
        inc_prioridad: this.editPrioridad
      })
      .subscribe({
        next: (res) => {
          this.mensajeExito.set(res.mensaje || 'Incidencia actualizada.');
          this.editandoId.set(null);
          this.cargarIncidencias();
        },
        error: (err) => {
          this.mensajeError.set(err?.error?.mensaje || 'No se pudo actualizar la incidencia.');
        }
      });
  }

  eliminar(id: number): void {
    this.mensajeError.set(null);
    this.mensajeExito.set(null);

    this.incidenciasService.eliminarIncidencia(id).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.mensaje || 'Incidencia eliminada.');
        this.cargarIncidencias();
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.mensaje || 'No se pudo eliminar la incidencia.');
      }
    });
  }

  etiquetaPrioridad(p: PrioridadIncidencia): string {
    if (p === 'A') return 'Alta';
    if (p === 'M') return 'Media';
    return 'Baja';
  }
}
