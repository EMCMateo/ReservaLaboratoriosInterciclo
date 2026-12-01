import { Component, inject, input, output, signal } from '@angular/core';
import { Laboratorio, LaboratoriosService } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-laboratorioeliminar',
  standalone: true,
  imports: [],
  templateUrl: './laboratorioeliminar.html',
  styleUrl: './laboratorioeliminar.css',
})
export class Laboratorioeliminar {
  private readonly service = inject(LaboratoriosService);
  readonly laboratorio = input.required<Laboratorio>();
  readonly eliminado = output<void>();
  readonly mensaje = signal('');
  readonly eliminando = signal(false);

  eliminar(): void {
    const lab = this.laboratorio();
    if (!window.confirm(`¿Eliminar el laboratorio ${lab.lab_nombre}?`)) return;
    this.eliminando.set(true);
    this.service.eliminar(lab.lab_codigo).subscribe({
      next: (r) => { this.mensaje.set(r.mensaje); this.eliminando.set(false); this.eliminado.emit(); },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo eliminar el laboratorio.'); this.eliminando.set(false); }
    });
  }
}
