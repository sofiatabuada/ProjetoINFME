import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Sintoma } from '../../../interfaces/models';

@Component({
  selector: 'app-admin-sintomas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-sintomas.component.html',
  styleUrl: './admin-sintomas.component.css'
})
export class AdminSintomasComponent implements OnInit {
  sintomas: Sintoma[] = [];
  loading = true;
  mostrarModal = false;
  editando: Sintoma | null = null;
  erro = '';
  gravando = false;
  pesquisa = '';
  filtroGravidade = '';

  form: any = { nome: '', descricao: '', gravidade: '', categoria: '' };

  gravidadeOpcoes = [
    { value: '1', label: '1 — Baixo' },
    { value: '2', label: '2 — Moderado' },
    { value: '3', label: '3 — Alto' },
    { value: '4', label: '4 — Grave' },
    { value: '5', label: '5 — Crítico' },
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void { this.carregar(); }

  carregar(): void {
    this.loading = true;
    this.apiService.getSintomas().subscribe({
      next: s => { this.sintomas = s; this.loading = false; },
      error: () => this.loading = false
    });
  }

  get filtrados(): Sintoma[] {
    const p = this.pesquisa.toLowerCase();
    return this.sintomas.filter(s =>
      (!p || s.nome.toLowerCase().includes(p) || s.categoria.toLowerCase().includes(p)) &&
      (!this.filtroGravidade || String(s.gravidade) === this.filtroGravidade)
    );
  }

  classeGravidade(g: number): string {
    return { 5: 'grav-5', 4: 'grav-4', 3: 'grav-3', 2: 'grav-2', 1: 'grav-1' }[g] ?? '';
  }

  labelGravidade(g: number): string {
    return { 5: 'Crítico', 4: 'Grave', 3: 'Alto', 2: 'Moderado', 1: 'Baixo' }[g] ?? '';
  }

  abrirModal(s?: Sintoma): void {
    this.editando = s ?? null; this.erro = '';
    this.form = s
      ? { nome: s.nome, descricao: s.descricao, gravidade: String(s.gravidade), categoria: s.categoria }
      : { nome: '', descricao: '', gravidade: '', categoria: '' };
    this.mostrarModal = true;
  }

  guardar(): void {
    this.erro = '';
    if (!this.form.nome || !this.form.gravidade || !this.form.categoria) {
      this.erro = 'Nome, gravidade e categoria são obrigatórios'; return;
    }
    this.gravando = true;
    const data = { ...this.form, gravidade: Number(this.form.gravidade) };
    const obs = this.editando
      ? this.apiService.putSintoma(this.editando._id, data)
      : this.apiService.postSintoma(data);
    obs.subscribe({
      next: () => { this.gravando = false; this.mostrarModal = false; this.carregar(); },
      error: e => { this.erro = e.error?.message ?? 'Erro'; this.gravando = false; }
    });
  }

  eliminar(s: Sintoma): void {
    if (!confirm(`Eliminar "${s.nome}"?`)) return;
    this.apiService.deleteSintoma(s._id).subscribe(() => this.carregar());
  }
}
