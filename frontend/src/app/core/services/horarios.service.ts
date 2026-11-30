import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LaboratoriosResponse } from './laboratorios.service';

export type TipoBloqueo = 'C' | 'M' | 'F';
export type EstadoFranjaCalendario = 'LIBRE' | 'PARCIAL' | 'PENDIENTE' | 'RESERVADA' | 'BLOQUEADO';

export interface FranjaHoraria {
  fra_codigo: number;
  fra_dia_semana: number;
  fra_hora_inicio: string;
  fra_hora_fin: string;
  LAB_LABORATORIOS_lab_codigo: number;
  lab_nombre?: string;
}

export interface FranjaInput {
  LAB_LABORATORIOS_lab_codigo: number;
  fra_dia_semana: number;
  fra_hora_inicio: string;
  fra_hora_fin: string;
}

export interface BloqueoHorario {
  blo_codigo: number;
  blo_fecha: string;
  blo_hora_inicio: string;
  blo_hora_fin: string;
  blo_tipo: TipoBloqueo;
  blo_motivo: string;
  LAB_USUARIOS_usu_codigo: number;
  LAB_LABORATORIOS_lab_codigo: number;
  creado_por?: string;
  lab_nombre?: string;
}

export interface BloqueoInput {
  LAB_LABORATORIOS_lab_codigo: number;
  blo_fecha: string;
  blo_hora_inicio: string;
  blo_hora_fin: string;
  blo_tipo: TipoBloqueo;
  blo_motivo: string;
}

export interface FranjaDisponibilidad extends FranjaHoraria {
  fecha: string;
  estado: EstadoFranjaCalendario;
  tipo_bloqueo?: TipoBloqueo;
  motivo: string | null;
  puestos_ocupados?: number;
  cupos_disponibles: number;
  capacidad_total: number;
}

export interface DiaCalendario {
  dia_semana: number;
  dia_nombre: string;
  fecha: string;
  franjas: FranjaDisponibilidad[];
}

export interface DisponibilidadSemanalResponse {
  ok: boolean;
  laboratorio: {
    lab_codigo: number;
    lab_nombre: string;
    lab_capacidad: number;
    lab_estado: 'D' | 'M';
    equipos_operativos: number;
    capacidad_efectiva: number;
  };
  semana_inicio: string;
  semana_fin: string;
  calendario: DiaCalendario[];
}

export interface FranjasListResponse {
  ok: boolean;
  franjas: FranjaHoraria[];
}

export interface FranjaMutationResponse {
  ok: boolean;
  mensaje: string;
  franja?: FranjaHoraria;
}

export interface BloqueosListResponse {
  ok: boolean;
  bloqueos: BloqueoHorario[];
}

export interface BloqueoMutationResponse {
  ok: boolean;
  mensaje: string;
  bloqueo?: BloqueoHorario;
}

export interface OperacionHorarioResponse {
  ok: boolean;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class HorariosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/horarios`;

  obtenerDisponibilidadSemanal(labCodigo: number, fecha?: string): Observable<DisponibilidadSemanalResponse> {
    let params = new HttpParams();
    if (fecha) {
      params = params.set('fecha', fecha);
    }
    return this.http.get<DisponibilidadSemanalResponse>(`${this.url}/disponibilidad/${labCodigo}`, { params });
  }

  listarFranjas(labCodigo: number): Observable<FranjasListResponse> {
    return this.http.get<FranjasListResponse>(`${this.url}/franjas/${labCodigo}`);
  }

  crearFranja(datos: FranjaInput): Observable<FranjaMutationResponse> {
    return this.http.post<FranjaMutationResponse>(`${this.url}/franjas`, datos);
  }

  actualizarFranja(id: number, datos: Partial<FranjaInput>): Observable<FranjaMutationResponse> {
    return this.http.put<FranjaMutationResponse>(`${this.url}/franjas/${id}`, datos);
  }

  eliminarFranja(id: number): Observable<OperacionHorarioResponse> {
    return this.http.delete<OperacionHorarioResponse>(`${this.url}/franjas/${id}`);
  }

  listarBloqueos(labCodigo: number): Observable<BloqueosListResponse> {
    return this.http.get<BloqueosListResponse>(`${this.url}/bloqueos/${labCodigo}`);
  }

  crearBloqueo(datos: BloqueoInput): Observable<BloqueoMutationResponse> {
    return this.http.post<BloqueoMutationResponse>(`${this.url}/bloqueos`, datos);
  }

  eliminarBloqueo(id: number): Observable<OperacionHorarioResponse> {
    return this.http.delete<OperacionHorarioResponse>(`${this.url}/bloqueos/${id}`);
  }

  listarLaboratorios(): Observable<LaboratoriosResponse> {
    return this.http.get<LaboratoriosResponse>(`${this.url}/laboratorios`);
  }
}