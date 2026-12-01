import { Component, inject, input, output, signal } from '@angular/core';
import { Equipo, EquiposServices } from '../../../core/services/equipos.services';

@Component({
  selector: 'app-equiposeliminar',
  standalone: true,
  imports: [],
  templateUrl: './equiposeliminar.html',
  styleUrl: './equiposeliminar.css',
})
export class Equiposeliminar {
  private readonly service = inject(EquiposServices);
  readonly equipo = input.required<Equipo>();
  readonly eliminado = output<void>();
  readonly mensaje = signal('');
  readonly eliminando = signal(false);

  eliminar(): void {
    const item = this.equipo();
    if (!window.confirm(`¿Eliminar el equipo ${item.equ_codigo}?`)) return;
    this.eliminando.set(true);
    this.service.eliminar(item.equ_id).subscribe({
      next: (r) => { this.mensaje.set(r.mensaje); this.eliminando.set(false); this.eliminado.emit(); },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo eliminar el equipo.'); this.eliminando.set(false); }
    });
  }
}
