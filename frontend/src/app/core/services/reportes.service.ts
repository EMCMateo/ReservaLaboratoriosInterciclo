import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ResumenReportes {
  total_laboratorios: number;
  total_equipos: number;
  total_reservas: number;
  total_incidencias: number;
  total_notificaciones: number;
}

export interface ReservaEstadoItem {
  res_estado: string;
  cantidad: number;
}

export interface IncidenciaPrioridadItem {
  inc_prioridad: string;
  cantidad: number;
}

export interface ActividadLaboratorioItem {
  lab_codigo: number;
  lab_nombre: string;
  lab_capacidad: number;
  total_equipos: number;
  total_reservas: number;
  total_incidencias: number;
}

export interface ReporteData {
  resumen: ResumenReportes;
  reservasPorEstado: ReservaEstadoItem[];
  incidenciasPorPrioridad: IncidenciaPrioridadItem[];
  porLaboratorio: ActividadLaboratorioItem[];
}

export interface ReportesResponse {
  ok: boolean;
  reporte: ReporteData;
}

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reportes`;

  obtenerReportes(): Observable<ReportesResponse> {
    return this.http.get<ReportesResponse>(this.url);
  }
}
