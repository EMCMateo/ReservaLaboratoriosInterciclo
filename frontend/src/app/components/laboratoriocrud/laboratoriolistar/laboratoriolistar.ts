import { Component, input, output } from '@angular/core';
import { Laboratorio, laboratorioImagenSrc, usarImagenAlternativa } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-laboratoriolistar',
  standalone: true,
  imports: [],
  templateUrl: './laboratoriolistar.html',
  styleUrl: './laboratoriolistar.css',
})
export class Laboratoriolistar {
  readonly laboratorios = input.required<Laboratorio[]>();
  readonly editar = output<Laboratorio>();
  readonly eliminar = output<Laboratorio>();

  imagenSrc(foto: string | null): string { return laboratorioImagenSrc(foto); }
  manejarErrorImagen(event: Event): void { usarImagenAlternativa(event); }
}
