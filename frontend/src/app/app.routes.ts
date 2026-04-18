import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

import { HomeComponent }         from './components/home/home.component';
import { LoginComponent }        from './components/login/login.component';
import { DashboardComponent }    from './components/dashboard/dashboard.component';
import { TriagemComponent }      from './components/triagem/triagem.component';
import { ListaEsperaComponent }  from './components/lista-espera/lista-espera.component';
import { BlocoComponent }        from './components/bloco/bloco.component';
import { ExamesComponent }       from './components/exames/exames.component';
import { AdminComponent }        from './components/admin/admin.component';
import { AdminUtilizadoresComponent } from './components/admin/utilizadores/admin-utilizadores.component';
import { AdminBlocosComponent }       from './components/admin/blocos/admin-blocos.component';
import { AdminSintomasComponent }     from './components/admin/sintomas/admin-sintomas.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },

  { path: 'dashboard',    component: DashboardComponent,   canActivate: [AuthGuard], data: { roles: ['admin','enfermeiro_triagem','medico_bloco','enfermeiro_bloco','medico_exames'] } },
  { path: 'lista-espera', component: ListaEsperaComponent, canActivate: [AuthGuard], data: { roles: ['admin','enfermeiro_triagem','medico_bloco','enfermeiro_bloco','medico_exames'] } },

  { path: 'triagem',      component: TriagemComponent,     canActivate: [AuthGuard], data: { roles: ['admin','enfermeiro_triagem'] } },
  { path: 'bloco',        component: BlocoComponent,       canActivate: [AuthGuard], data: { roles: ['admin','medico_bloco','enfermeiro_bloco'] } },
  { path: 'exames',       component: ExamesComponent,      canActivate: [AuthGuard], data: { roles: ['admin','medico_exames'] } },

  { path: 'admin',              component: AdminComponent,             canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'admin/utilizadores', component: AdminUtilizadoresComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'admin/blocos',       component: AdminBlocosComponent,       canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'admin/sintomas',     component: AdminSintomasComponent,     canActivate: [AuthGuard], data: { roles: ['admin'] } },

  { path: '**', redirectTo: '' }
];
