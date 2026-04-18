import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Bloco, Utilizador } from '../../../interfaces/models';

@Component({
  selector: 'app-admin-blocos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-blocos.component.html',
  styleUrl: './admin-blocos.component.css'
})
export class AdminBlocosComponent implements OnInit {
  blocos: Bloco[] = [];
  utilizadores: Utilizador[] = [];
  loading = true;
  // edições locais por bloco
  edicoes: Record<string, { medicoId: string; enfermeiroId: string }> = {};
  guardado: Record<string, boolean> = {};

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getUtilizadores().subscribe(u => this.utilizadores = u);
    this.carregar();
  }

  carregar(): void {
    this.loading = true;
    this.apiService.getBlocos().subscribe({
      next: b => {
        this.blocos = b;
        b.forEach(bl => {
          this.edicoes[bl._id] = {
            medicoId:     bl.medicoId    ?? '',
            enfermeiroId: bl.enfermeiroId ?? '',
          };
        });
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  get medicos(): Utilizador[] {
    return this.utilizadores.filter(u => u.role === 'medico_bloco');
  }

  get enfermeiros(): Utilizador[] {
    return this.utilizadores.filter(u => u.role === 'enfermeiro_bloco');
  }

  guardar(b: Bloco): void {
    const ed = this.edicoes[b._id];
    this.apiService.putBloco(b._id, {
      medicoId:     ed.medicoId     || null,
      enfermeiroId: ed.enfermeiroId || null,
    }).subscribe(() => {
      this.guardado[b._id] = true;
      setTimeout(() => this.guardado[b._id] = false, 2000);
      this.carregar();
    });
  }
}
