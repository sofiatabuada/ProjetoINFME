import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ROLE_LABEL, RoleUtilizador } from '../../interfaces/models';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  nomeUtilizador: string = '';
  roleLabel: string = '';
  role: string = '';
  isLoggedIn: boolean = false;
  isLoginPage: boolean = false;
  rotaMain: string = '/dashboard';

  private tokenInterval: any;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.lerToken();
    this.tokenInterval = setInterval(() => this.lerToken(), 1000);

    // Detetar se estamos na página de login
    this.router.events.pipe(
        filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      this.isLoginPage = e.urlAfterRedirects === '/login';
    });

    this.isLoginPage = this.router.url === '/login';
  }

  ngOnDestroy(): void {
    clearInterval(this.tokenInterval);
  }

  lerToken(): void {
    const token = sessionStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.isLoggedIn = true;
        this.role = payload.role;
        this.roleLabel = ROLE_LABEL[payload.role as RoleUtilizador] ?? payload.role;
        this.nomeUtilizador = payload.nome ?? '';
        this.definirRotaMain(payload.role);
      } catch {
        this.limpar();
      }
    } else {
      this.limpar();
    }
  }

  definirRotaMain(role: string): void {
    const map: Record<string, string> = {
      admin: '/admin',
      enfermeiro_triagem: '/triagem',
      medico_bloco: '/bloco',
      enfermeiro_bloco: '/bloco',
      medico_exames: '/exames',
    };
    this.rotaMain = map[role] ?? '/dashboard';
  }

  logout(): void {
    sessionStorage.removeItem('token');
    this.limpar();
    this.router.navigate(['/login']);
  }

  limpar(): void {
    this.isLoggedIn = false;
    this.nomeUtilizador = '';
    this.roleLabel = '';
    this.role = '';
  }
}