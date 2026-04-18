import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Utilizador, Bloco, ROLE_LABEL, RoleUtilizador } from '../../../interfaces/models';

@Component({
  selector: 'app-admin-utilizadores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-utilizadores.component.html',
  styleUrl: './admin-utilizadores.component.css'
})
export class AdminUtilizadoresComponent implements OnInit {
  utilizadores: Utilizador[] = [];
  blocos: Bloco[] = [];
  loading = true;
  mostrarModal = false;
  editando: Utilizador | null = null;
  erro = '';
  gravando = false;

  form: any = { nome: '', email: '', password: '', role: '', blocoId: '' };
  roleLabel = ROLE_LABEL;
  roles: { value: RoleUtilizador; label: string }[] = [
    { value: 'admin',              label: 'Administrador' },
    { value: 'enfermeiro_triagem', label: 'Enfermeiro Triagem' },
    { value: 'medico_bloco',       label: 'Médico de Bloco' },
    { value: 'enfermeiro_bloco',   label: 'Enfermeiro de Bloco' },
    { value: 'medico_exames',      label: 'Médico de Exames' },
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.carregar();
    this.apiService.getBlocos().subscribe(b => this.blocos = b);
  }

  carregar(): void {
    this.loading = true;
    this.apiService.getUtilizadores().subscribe({
      next: u => { this.utilizadores = u; this.loading = false; },
      error: () => this.loading = false
    });
  }

  nomePorId(id?: string): string {
    if (!id) return '—';
    const b = this.blocos.find(b => b._id === id);
    return b ? `Bloco ${b.numero} (${b.cor})` : '—';
  }

  abrirModal(u?: Utilizador): void {
    this.editando = u ?? null; this.erro = '';
    this.form = u
      ? { nome: u.nome, email: u.email, password: '', role: u.role, blocoId: u.blocoId ?? '' }
      : { nome: '', email: '', password: '', role: '', blocoId: '' };
    this.mostrarModal = true;
  }

  guardar(): void {
    this.erro = '';
    if (!this.form.nome || !this.form.email || !this.form.role || (!this.editando && !this.form.password)) {
      this.erro = 'Preenche todos os campos obrigatórios'; return;
    }
    this.gravando = true;
    const data: any = { nome: this.form.nome, email: this.form.email, role: this.form.role, blocoId: this.form.blocoId || null };
    if (this.form.password) data.password = this.form.password;
    const obs = this.editando
      ? this.apiService.putUtilizador(this.editando._id, data)
      : this.apiService.postUtilizador(data);
    obs.subscribe({
      next: () => { this.gravando = false; this.mostrarModal = false; this.carregar(); },
      error: e => { this.erro = e.error?.message ?? 'Erro'; this.gravando = false; }
    });
  }

  eliminar(u: Utilizador): void {
    if (!confirm(`Eliminar ${u.nome}?`)) return;
    this.apiService.deleteUtilizador(u._id).subscribe(() => this.carregar());
  }

  precisaBloco(): boolean {
    return this.form.role === 'medico_bloco' || this.form.role === 'enfermeiro_bloco';
  }
}
