import { Component, inject, signal } from '@angular/core';
import { Laboratorio, LaboratoriosService } from '../../core/services/laboratorios.service';
import { Laboratoriolistar } from '../../components/laboratoriocrud/laboratoriolistar/laboratoriolistar';
import { Laboratorioadd } from '../../components/laboratoriocrud/laboratorioadd/laboratorioadd';
import { Laboratorioeditar } from '../../components/laboratoriocrud/laboratorioeditar/laboratorioeditar';
import { Laboratorioeliminar } from '../../components/laboratoriocrud/laboratorioeliminar/laboratorioeliminar';

@Component({ selector: 'app-crud-laboratorios', standalone: true, imports: [Laboratoriolistar, Laboratorioadd, Laboratorioeditar, Laboratorioeliminar], templateUrl: './crud.laboratorios.html', styleUrl: './crud.laboratorios.css' })
export class CrudLaboratorios {
  private readonly service = inject(LaboratoriosService);
  readonly items = signal<Laboratorio[]>([]);
  readonly editando = signal<Laboratorio | null>(null);
  readonly eliminando = signal<Laboratorio | null>(null);
  readonly mensaje = signal('');

  constructor() { this.cargar(); }
  cargar(): void { this.service.listar().subscribe({ next: r => this.items.set(r.laboratorios), error: e => this.mensaje.set(e.error?.mensaje ?? 'No se pudo cargar laboratorios.') }); }
  alCrear(): void { this.mensaje.set(''); this.cargar(); }
  alEditar(): void { this.editando.set(null); this.cargar(); }
  alEliminar(): void { this.eliminando.set(null); this.cargar(); }
}
