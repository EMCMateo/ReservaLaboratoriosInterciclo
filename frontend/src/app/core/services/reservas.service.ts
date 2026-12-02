import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RolUsuario } from '../models/auth.model';

export type TipoReserva = 'L' | 'P';
export type EstadoReserva = 'P' | 'A' | 'R' | 'C' | 'F';

export interface ReservaItem {
  res_codigo: number;
  res_tipo: TipoReserva;
  res_fecha: string;
  res_hora_inicio: string;
  res_hora_fin: string;
  res_motivo: string | null;
  res_estado: EstadoReserva;
  res_mensaje_admin: string | null;
  res_creado_en: string;
  LAB_USUARIOS_usu_codigo: number;
  LAB_LABORATORIOS_lab_codigo: number;
  LAB_EQUIPOS_equ_id: number | null;
  LAB_USUARIOS_usu_codigo2: number | null;
  LAB_ASIGNATURAS_asg_codigo: number | null;
  solicitante?: string;
  solicitante_rol?: RolUsuario;
  revisado_por?: string | null;
  lab_nombre: string;
  equ_codigo?: number | null;
  asg_nombre?: string | null;
}

export interface CrearReservaInput {
  LAB_LABORATORIOS_lab_codigo: number;
  res_fecha: string;
  res_hora_inicio: string;
  res_hora_fin: string;
  res_motivo?: string;
  LAB_ASIGNATURAS_asg_codigo?: number;
  LAB_EQUIPOS_equ_id?: number;
}

export interface AsignaturaItem {
  asg_codigo: number;
  asg_nombre: string;
}

export interface EquipoDisponibleItem {
  equ_id: number;
  equ_codigo: number;
  equ_estado: 'O' | 'D' | 'R';
  tip_descripcion: string;
  disponible: 0 | 1;
}

export interface ReservasListResponse {
  ok: boolean;
  reservas: ReservaItem[];
}

export interface CrearReservaResponse {
  ok: boolean;
  mensaje: string;
  reserva: ReservaItem;
}

export interface OperacionReservaResponse {
  ok: boolean;
  mensaje: string;
}

export interface AsignaturasResponse {
  ok: boolean;
  asignaturas: AsignaturaItem[];
}

export interface EquiposDisponiblesResponse {
  ok: boolean;
  equipos: EquipoDisponibleItem[];
}

@Injectable({ providedIn: 'root' })
export class ReservasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reservas`;

  listarReservas(filtros?: { estado?: string; lab_codigo?: number; fecha?: string }): Observable<ReservasListResponse> {
    let params = new HttpParams();
    if (filtros?.estado) params = params.set('estado', filtros.estado);
    if (filtros?.lab_codigo) params = params.set('lab_codigo', String(filtros.lab_codigo));
    if (filtros?.fecha) params = params.set('fecha', filtros.fecha);

    return this.http.get<ReservasListResponse>(this.url, { params });
  }

  crearReserva(datos: CrearReservaInput): Observable<CrearReservaResponse> {
    return this.http.post<CrearReservaResponse>(this.url, datos);
  }

  resolverReserva(id: number, res_estado: 'A' | 'R', res_mensaje_admin: string): Observable<OperacionReservaResponse> {
    return this.http.put<OperacionReservaResponse>(`${this.url}/${id}/resolver`, {
      res_estado,
      res_mensaje_admin
    });
  }

  cancelarReserva(id: number): Observable<OperacionReservaResponse> {
    return this.http.put<OperacionReservaResponse>(`${this.url}/${id}/cancelar`, {});
  }

  listarAsignaturas(): Observable<AsignaturasResponse> {
    return this.http.get<AsignaturasResponse>(`${this.url}/asignaturas`);
  }

  listarEquiposDisponibles(
    labCodigo: number,
    fecha: string,
    horaInicio: string,
    horaFin: string
  ): Observable<EquiposDisponiblesResponse> {
    const params = new HttpParams()
      .set('fecha', fecha)
      .set('hora_inicio', horaInicio)
      .set('hora_fin', horaFin);

    return this.http.get<EquiposDisponiblesResponse>(`${this.url}/equipos-disponibles/${labCodigo}`, { params });
  }
}