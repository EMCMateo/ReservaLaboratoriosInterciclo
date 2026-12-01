import { Component, effect, inject, input, output, signal } from '@angular/core';
import { Equipo, EquipoInput, EquiposServices, EstadoEquipo } from '../../../core/services/equipos.services';
import { Laboratorio } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-equiposeditar',
  standalone: true,
  imports: [],
  templateUrl: './equiposeditar.html',
  styleUrl: './equiposeditar.css',
})
export class Equiposeditar {
  private readonly service = inject(EquiposServices);
  readonly equipo = input.required<Equipo>();
  readonly laboratorios = input.required<Laboratorio[]>();
  readonly actualizado = output<void>();
  readonly codigo = signal('');
  readonly tipo = signal('1');
  readonly laboratorio = signal('');
  readonly estado = signal<EstadoEquipo>('O');
  readonly mensaje = signal('');
  readonly guardando = signal(false);

  constructor() {
    effect(() => {
      const item = this.equipo();
      this.codigo.set(String(item.equ_codigo));
      this.tipo.set(String(item.tipo_codigo));
      this.laboratorio.set(String(item.lab_codigo));
      this.estado.set(item.equ_estado);
      this.mensaje.set('');
    });
  }

  guardar(): void {
    const item = this.equipo();
    const data: EquipoInput = {
      equ_codigo: Number(this.codigo()),
      LAB_TIPOS_EQUIPO_tip_codigo: Number(this.tipo()),
      LAB_LABORATORIOS_lab_codigo: Number(this.laboratorio()),
      equ_estado: this.estado()
    };
    if (!data.equ_codigo || !data.LAB_TIPOS_EQUIPO_tip_codigo || !data.LAB_LABORATORIOS_lab_codigo) {
      this.mensaje.set('Completa el código, tipo y laboratorio.');
      return;
    }
    this.guardando.set(true);
    this.service.editar(item.equ_id, data).subscribe({
      next: (r) => { this.mensaje.set(r.mensaje); this.guardando.set(false); this.actualizado.emit(); },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo editar el equipo.'); this.guardando.set(false); }
    });
  }
}
