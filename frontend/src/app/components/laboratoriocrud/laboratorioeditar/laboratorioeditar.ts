import { Component, effect, inject, input, output, signal } from '@angular/core';
import { Laboratorio, LaboratorioInput, LaboratoriosService, laboratorioImagenSrc, usarImagenAlternativa } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-laboratorioeditar',
  standalone: true,
  imports: [],
  templateUrl: './laboratorioeditar.html',
  styleUrl: './laboratorioeditar.css',
})
export class Laboratorioeditar {
  private readonly service = inject(LaboratoriosService);
  readonly laboratorio = input.required<Laboratorio>();
  readonly actualizado = output<void>();
  readonly nombre = signal('');
  readonly ubicacion = signal('');
  readonly capacidad = signal('');
  readonly software = signal('');
  readonly foto = signal('');
  readonly estado = signal<'D' | 'M'>('D');
  readonly mensaje = signal('');
  readonly guardando = signal(false);

  imagenSrc(foto: string): string { return laboratorioImagenSrc(foto); }
  manejarErrorImagen(event: Event): void { usarImagenAlternativa(event); }

  constructor() {
    effect(() => {
      const lab = this.laboratorio();
      this.nombre.set(lab.lab_nombre);
      this.ubicacion.set(String(lab.LAB_UBICACIONES_ubi_codigo));
      this.capacidad.set(String(lab.lab_capacidad));
      this.software.set(lab.lab_software_usado);
      this.foto.set(lab.lab_foto_url ?? '');
      this.estado.set(lab.lab_estado);
      this.mensaje.set('');
    });
  }

  guardar(): void {
    const lab = this.laboratorio();
    const data: LaboratorioInput = {
      lab_nombre: this.nombre().trim(),
      LAB_UBICACIONES_ubi_codigo: Number(this.ubicacion()),
      lab_capacidad: Number(this.capacidad()),
      lab_software_usado: this.software().trim(),
      lab_foto_url: this.foto().trim() || null,
      lab_estado: this.estado()
    };
    if (!data.lab_nombre || !data.lab_software_usado || !data.LAB_UBICACIONES_ubi_codigo || !data.lab_capacidad) {
      this.mensaje.set('Completa nombre, ubicación, capacidad y software.');
      return;
    }
    this.guardando.set(true);
    this.service.editar(lab.lab_codigo, data).subscribe({
      next: (r) => { this.mensaje.set(r.mensaje); this.guardando.set(false); this.actualizado.emit(); },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo editar el laboratorio.'); this.guardando.set(false); }
    });
  }
}
