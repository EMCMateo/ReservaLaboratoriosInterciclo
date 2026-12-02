import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NotificacionItem,
  NotificacionesService
} from '../../../core/services/notificaciones.service';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notificaciones-proto.html',
  styleUrl: './notificaciones-proto.css'
})
export class NotificacionesProto implements OnInit {
  private readonly notificacionesService = inject(NotificacionesService);

  readonly notificaciones = signal<NotificacionItem[]>([]);
  readonly cargando = signal(false);
  readonly mensajeError = signal<string | null>(null);

  filtroTipo = '';

  ngOnInit(): void {
    this.cargarNotificaciones();
  }

  cargarNotificaciones(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);

    this.notificacionesService
      .listarNotificaciones({ tipo: this.filtroTipo || undefined })
      .subscribe({
        next: (res) => {
          this.notificaciones.set(res.notificaciones || []);
          this.cargando.set(false);
        },
        error: (err) => {
          this.mensajeError.set(
            err?.error?.mensaje || 'No se pudieron cargar las notificaciones.'
          );
          this.cargando.set(false);
        }
      });
  }

  etiquetaTipo(tipo: string): string {
    switch (tipo) {
      case 'I':
        return 'Incidencia';
      case 'N':
        return 'Reserva / General';
      case 'R':
        return 'Recordatorio';
      case 'A':
        return 'Aviso';
      default:
        return tipo;
    }
  }
}
