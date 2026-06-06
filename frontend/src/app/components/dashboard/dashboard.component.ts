import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ButtonCardComponent } from '../button-card/button-card.component';
import { Avaliacao, COR_LABEL, ESTADO_LABEL, CorTriagem, ROLE_LABEL, RoleUtilizador } from '../../interfaces/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  avaliacoes: Avaliacao[] = [];
  loading = true;
  nomeUtilizador = '';
  role = '';
  roleLabel = '';
  private timer: any;

  corLabel = COR_LABEL;
  estadoLabel = ESTADO_LABEL;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.lerToken();
    this.carregar();
    this.timer = setInterval(() => this.carregar(), 15000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  carregar(): void {
    this.apiService.getAvaliacoes().subscribe({
      next: (a) => { this.avaliacoes = a; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  lerToken(): void {
    const token = sessionStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.nomeUtilizador = payload.nome ?? '';
      this.role = payload.role;
      this.roleLabel = ROLE_LABEL[payload.role as RoleUtilizador] ?? '';
    }
  }

  contar(cor: CorTriagem): number {
    return this.avaliacoes.filter(a => a.corTriagem === cor && a.estado === 'em_espera').length;
  }

  get emEspera(): number {
    return this.avaliacoes.filter(a => a.estado === 'em_espera').length;
  }

  get recentes(): Avaliacao[] {
    const ativos = ['em_espera', 'no_bloco', 'em_exames'];
    return this.avaliacoes.filter(a => ativos.includes(a.estado)).slice(0, 10);
  }
}
