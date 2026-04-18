import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Avaliacao, COR_LABEL, CorTriagem } from '../../interfaces/models';

@Component({
  selector: 'app-lista-espera',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-espera.component.html',
  styleUrl: './lista-espera.component.css'
})
export class ListaEsperaComponent implements OnInit, OnDestroy {
  lista: Avaliacao[] = [];
  loading = true;
  private timer: any;

  coresOrdem: CorTriagem[] = ['vermelho', 'laranja', 'amarelo', 'verde', 'azul'];
  corLabel = COR_LABEL;
  blocoMap: Record<CorTriagem, number> = { vermelho: 1, laranja: 2, amarelo: 3, verde: 4, azul: 5 };
  corIcon: Record<CorTriagem, string> = { vermelho: '🔴', laranja: '🟠', amarelo: '🟡', verde: '🟢', azul: '🔵' };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.carregar();
    this.timer = setInterval(() => this.carregar(), 15000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  carregar(): void {
    this.apiService.getListaEspera().subscribe({
      next: (l) => { this.lista = l; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  porCor(cor: CorTriagem): Avaliacao[] {
    return this.lista.filter(a => a.corTriagem === cor);
  }

  minutosEspera(a: Avaliacao): number {
    return Math.floor((Date.now() - new Date(a.createdAt).getTime()) / 60000);
  }
}
