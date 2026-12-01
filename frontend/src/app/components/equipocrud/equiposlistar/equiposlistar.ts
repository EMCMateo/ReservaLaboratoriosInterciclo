import { Component, input, output } from '@angular/core';
import { Equipo } from '../../../core/services/equipos.services';

@Component({
  selector: 'app-equiposlistar',
  standalone: true,
  imports: [],
  templateUrl: './equiposlistar.html',
  styleUrl: './equiposlistar.css',
})
export class Equiposlistar {
  readonly equipos = input.required<Equipo[]>();
  readonly editar = output<Equipo>();
  readonly eliminar = output<Equipo>();
}
