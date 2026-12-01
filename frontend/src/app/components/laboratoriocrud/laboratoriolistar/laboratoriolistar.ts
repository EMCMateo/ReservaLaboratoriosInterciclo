import { Component, input, output } from '@angular/core';
import { Laboratorio } from '../../../core/services/laboratorios.service';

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
}
