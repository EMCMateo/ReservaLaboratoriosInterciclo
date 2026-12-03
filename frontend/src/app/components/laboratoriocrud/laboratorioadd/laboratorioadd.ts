import { Component, inject, output, signal } from '@angular/core';
import { LaboratorioInput, LaboratoriosService, laboratorioImagenSrc, usarImagenAlternativa } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-laboratorioadd',
  standalone: true,
  imports: [],
  templateUrl: './laboratorioadd.html',
  styleUrl: './laboratorioadd.css',
})
export class Laboratorioadd {
  private readonly service = inject(LaboratoriosService);
  readonly creado = output<void>();
  readonly nombre = signal('');
  readonly ubicacion = signal('1');
  readonly capacidad = signal('1');
  readonly software = signal('');
  readonly foto = signal('');
  readonly estado = signal<'D' | 'M'>('D');
  readonly mensaje = signal('');
  readonly guardando = signal(false);

  imagenSrc(foto: string): string { return laboratorioImagenSrc(foto); }
  manejarErrorImagen(event: Event): void { usarImagenAlternativa(event); }

  crear(): void {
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
    this.mensaje.set('');
    this.service.crear(data).subscribe({
      next: (r) => {
        this.mensaje.set(r.mensaje);
        this.nombre.set(''); this.ubicacion.set('1'); this.capacidad.set('1');
        this.software.set(''); this.foto.set(''); this.estado.set('D');
        this.guardando.set(false); this.creado.emit();
      },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo crear el laboratorio.'); this.guardando.set(false); }
    });
  }
}
