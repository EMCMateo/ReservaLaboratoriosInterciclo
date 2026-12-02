import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RolUsuario } from '../models/auth.model';

export type TipoNotificacion = 'N' | 'I' | 'R' | 'A';

export interface NotificacionItem {
  not_codigo: number;
  not_tipo: TipoNotificacion | string;
  not_mensaje: string;
  not_creada_en: string;
  LAB_USUARIOS_usu_codigo: number;
  LAB_RESERVAS_res_codigo: number | null;
  LAB_INCIDENCIAS_inc_codigo: number | null;
  usu_usuario?: string;
  usu_rol?: RolUsuario;
}

export interface NotificacionesListResponse {
  ok: boolean;
  notificaciones: NotificacionItem[];
}

@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/notificaciones`;

  listarNotificaciones(filtros?: { tipo?: string }): Observable<NotificacionesListResponse> {
    let params = new HttpParams();
    if (filtros?.tipo) {
      params = params.set('tipo', filtros.tipo);
    }
    return this.http.get<NotificacionesListResponse>(this.url, { params });
  }
}
