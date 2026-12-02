import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  ReporteData,
  ReportesService
} from '../../../core/services/reportes.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reportes-proto.html',
  styleUrl: './reportes-proto.css'
})
export class ReportesProto implements OnInit {
  private readonly reportesService = inject(ReportesService);

  readonly reporte = signal<ReporteData | null>(null);
  readonly cargando = signal(false);
  readonly mensajeError = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarReportes();
  }

  cargarReportes(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);

    this.reportesService.obtenerReportes().subscribe({
      next: (res) => {
        this.reporte.set(res.reporte || null);
        this.cargando.set(false);
      },
      error: (err) => {
        this.mensajeError.set(
          err?.error?.mensaje || 'No se pudieron cargar los reportes.'
        );
        this.cargando.set(false);
      }
    });
  }

  etiquetaEstadoReserva(estado: string): string {
    switch (estado) {
      case 'P':
        return 'Pendiente (P)';
      case 'A':
        return 'Aprobada (A)';
      case 'R':
        return 'Rechazada (R)';
      case 'C':
        return 'Cancelada (C)';
      case 'F':
        return 'Finalizada (F)';
      default:
        return estado;
    }
  }

  etiquetaPrioridad(prioridad: string): string {
    switch (prioridad) {
      case 'A':
        return 'Alta (A)';
      case 'M':
        return 'Media (M)';
      case 'B':
        return 'Baja (B)';
      default:
        return prioridad;
    }
  }
}
