import { Routes } from '@angular/router';
import { MainLayout } from './pages/main-layout/main-layout';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { IncidenciasProto } from './components/main-layout/incidencias/incidencias-proto';
import { NotificacionesProto } from './components/main-layout/notificaciones/notificaciones-proto';
import { ReportesProto } from './components/main-layout/reportes/reportes-proto';
import { Login } from './components/auth/login/login';
import { Inicio } from './components/main-layout/inicio/inicio';
import { CrudUsuariosPage } from './pages/crud-usuarios-page/crud-usuarios-page';
import { CrudEquiposPage } from './pages/crud.equipos-page/crud.equipos-page';
import { CrudLaboratorios } from './pages/crud.laboratorios/crud.laboratorios';
import { CalendarioSemanalPage } from './pages/calendario-semanal/calendario-semanal';
import { GestionHorariosPage } from './pages/gestion-horarios/gestion-horarios';
import { ReservasUsuarioPage } from './pages/reservas-usuario/reservas-usuario';
import { GestionReservasAdminPage } from './pages/gestion-reservas/gestion-reservas';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'main',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', component: Inicio, pathMatch: 'full' },
      {
        path: 'calendario',
        component: CalendarioSemanalPage
      },
      {
        path: 'reservas',
        canActivate: [roleGuard(['D', 'E'])],
        component: ReservasUsuarioPage
      },
      {
        path: 'gestion-reservas',
        canActivate: [roleGuard(['A'])],
        component: GestionReservasAdminPage
      },
      {
        path: 'horarios',
        canActivate: [roleGuard(['A'])],
        component: GestionHorariosPage
      },
      {
        path: 'incidencias',
        component: IncidenciasProto
      },
      {
        path: 'notificaciones',
        component: NotificacionesProto
      },
      {
        path: 'reportes',
        canActivate: [roleGuard(['A'])],
        component: ReportesProto
      },
      {
        path: 'docentes',
        canActivate: [roleGuard(['A'])],
        component: CrudUsuariosPage
      },
      {
        path: 'estudiantes',
        canActivate: [roleGuard(['A'])],
        component: CrudUsuariosPage
      },
      {
        path: 'lab',
        canActivate: [roleGuard(['A'])],
        component: CrudLaboratorios
      },
      {
        path: 'equipo',
        canActivate: [roleGuard(['A'])],
        component: CrudEquiposPage
      }
    ]
  },
  { path: '', redirectTo: 'main', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];