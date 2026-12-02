import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RolUsuario } from '../models/auth.model';

export type PrioridadIncidencia = 'B' | 'M' | 'A';

export interface IncidenciaItem {
  inc_codigo: number;
  inc_descripcion: string;
  inc_prioridad: PrioridadIncidencia;
  inc_creado_en: string;
  inc_actualizado_en: string | null;
  LAB_USUARIOS_usu_codigo: number;
  reportado_por: string;
  reportado_rol?: RolUsuario;
  LAB_EQUIPOS_equ_id: number;
  equ_codigo: number;
  equ_estado: 'O' | 'D' | 'R';
  LAB_LABORATORIOS_lab_codigo: number;
  lab_nombre: string;
}

export interface CrearIncidenciaInput {
  inc_descripcion: string;
  inc_prioridad: PrioridadIncidencia;
  LAB_EQUIPOS_equ_id: number;
}

export interface ActualizarIncidenciaInput {
  inc_descripcion?: string;
  inc_prioridad?: PrioridadIncidencia;
}

export interface IncidenciasListResponse {
  ok: boolean;
  incidencias: IncidenciaItem[];
}

export interface IncidenciaDetalleResponse {
  ok: boolean;
  mensaje?: string;
  incidencia: IncidenciaItem;
}

export interface OperacionIncidenciaResponse {
  ok: boolean;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class IncidenciasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/incidencias`;

  listarIncidencias(filtros?: { prioridad?: string; equ_id?: number }): Observable<IncidenciasListResponse> {
    let params = new HttpParams();
    if (filtros?.prioridad) params = params.set('prioridad', filtros.prioridad);
    if (filtros?.equ_id) params = params.set('equ_id', String(filtros.equ_id));

    return this.http.get<IncidenciasListResponse>(this.url, { params });
  }

  crearIncidencia(datos: CrearIncidenciaInput): Observable<IncidenciaDetalleResponse> {
    return this.http.post<IncidenciaDetalleResponse>(this.url, datos);
  }

  actualizarIncidencia(id: number, datos: ActualizarIncidenciaInput): Observable<IncidenciaDetalleResponse> {
    return this.http.put<IncidenciaDetalleResponse>(`${this.url}/${id}`, datos);
  }

  eliminarIncidencia(id: number): Observable<OperacionIncidenciaResponse> {
    return this.http.delete<OperacionIncidenciaResponse>(`${this.url}/${id}`);
  }
}
