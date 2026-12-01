import { Component, inject, signal } from '@angular/core';
import { Equipo, EquiposServices } from '../../core/services/equipos.services';
import { Laboratorio, LaboratoriosService } from '../../core/services/laboratorios.service';
import { Equiposlistar } from '../../components/equipocrud/equiposlistar/equiposlistar';
import { Equiposadd } from '../../components/equipocrud/equiposadd/equiposadd';
import { Equiposeditar } from '../../components/equipocrud/equiposeditar/equiposeditar';
import { Equiposeliminar } from '../../components/equipocrud/equiposeliminar/equiposeliminar';

@Component({ selector: 'app-crud-equipos', standalone: true, imports: [Equiposlistar, Equiposadd, Equiposeditar, Equiposeliminar], templateUrl: './crud.equipos-page.html', styleUrl: './crud.equipos-page.css' })
export class CrudEquiposPage {
  private readonly service = inject(EquiposServices);
  private readonly labsService = inject(LaboratoriosService);
  readonly items = signal<Equipo[]>([]);
  readonly laboratorios = signal<Laboratorio[]>([]);
  readonly editando = signal<Equipo | null>(null);
  readonly eliminando = signal<Equipo | null>(null);
  readonly mensaje = signal('');

  constructor() { this.cargar(); this.labsService.listar().subscribe({ next: r => this.laboratorios.set(r.laboratorios), error: e => this.mensaje.set(e.error?.mensaje ?? 'No se pudieron cargar laboratorios.') }); }
  cargar(): void { this.service.listar().subscribe({ next: r => this.items.set(r.equipos), error: e => this.mensaje.set(e.error?.mensaje ?? 'No se pudieron cargar equipos.') }); }
  alCrear(): void { this.mensaje.set(''); this.cargar(); }
  alEditar(): void { this.editando.set(null); this.cargar(); }
  alEliminar(): void { this.eliminando.set(null); this.cargar(); }
}
