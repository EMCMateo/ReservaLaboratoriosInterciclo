import { Component, inject, input, output, signal } from '@angular/core';
import { EquiposServices, EquipoInput, EstadoEquipo } from '../../../core/services/equipos.services';
import { Laboratorio } from '../../../core/services/laboratorios.service';

@Component({
  selector: 'app-equiposadd',
  standalone: true,
  imports: [],
  templateUrl: './equiposadd.html',
  styleUrl: './equiposadd.css',
})
export class Equiposadd {
  private readonly service = inject(EquiposServices);
  readonly laboratorios = input.required<Laboratorio[]>();
  readonly creado = output<void>();
  readonly codigo = signal('');
  readonly tipo = signal('1');
  readonly laboratorio = signal('');
  readonly estado = signal<EstadoEquipo>('O');
  readonly mensaje = signal('');
  readonly guardando = signal(false);

  crear(): void {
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
    this.service.crear(data).subscribe({
      next: (r) => { this.mensaje.set(r.mensaje); this.codigo.set(''); this.tipo.set('1'); this.laboratorio.set(''); this.estado.set('O'); this.guardando.set(false); this.creado.emit(); },
      error: (e) => { this.mensaje.set(e.error?.mensaje ?? 'No se pudo crear el equipo.'); this.guardando.set(false); }
    });
  }
}
