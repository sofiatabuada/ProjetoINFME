import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ButtonCardComponent } from '../button-card/button-card.component';
import { Avaliacao, COR_LABEL, ESTADO_LABEL, CorTriagem, EstadoAvaliacao, ROLE_LABEL, RoleUtilizador } from '../../interfaces/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  avaliacoes: Avaliacao[] = [];
  loading = true;
  nomeUtilizador = '';
  role = '';
  roleLabel = '';

  corLabel = COR_LABEL;
  estadoLabel = ESTADO_LABEL;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.lerToken();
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
    return this.avaliacoes.filter(a => a.corTriagem === cor).length;
  }

  get emEspera(): number {
    return this.avaliacoes.filter(a => a.estado === 'em_espera').length;
  }

  get recentes(): Avaliacao[] {
    return this.avaliacoes.slice(0, 10);
  }
}
