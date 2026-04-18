import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Exame } from '../../interfaces/models';

@Component({
  selector: 'app-exames',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './exames.component.html',
  styleUrl: './exames.component.css'
})
export class ExamesComponent implements OnInit {
  exames: Exame[] = [];
  loading = true;
  resultados: Record<string, string> = {};
  notas: Record<string, string> = {};
  gravando: Record<string, boolean> = {};
  pdfs: Record<string, string> = {};

  constructor(private apiService: ApiService) {}

  ngOnInit(): void { this.carregar(); }

  carregar(): void {
    this.loading = true;
    this.apiService.getExamesPendentes().subscribe({
      next: e => { this.exames = e; this.loading = false; },
      error: () => this.loading = false
    });
  }

  selecionarPDF(id: string, event: any): void {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Ficheiro demasiado grande. Máximo 5MB.'); return;
    }
    const reader = new FileReader();
    reader.onload = () => { this.pdfs[id] = reader.result as string; };
    reader.readAsDataURL(file);
  }

  enviarResultado(ex: Exame): void {
    if (!this.resultados[ex._id]) return;
    this.gravando[ex._id] = true;
    this.apiService.patchResultado(ex._id, {
      resultado:      this.resultados[ex._id],
      notasResultado: this.notas[ex._id] ?? '',
      relatorioPDF:   this.pdfs[ex._id] ?? null
    }).subscribe({
      next: updated => {
        const i = this.exames.findIndex(e => e._id === ex._id);
        if (i !== -1) this.exames[i] = updated;
        this.gravando[ex._id] = false;
      },
      error: () => this.gravando[ex._id] = false
    });
  }
}