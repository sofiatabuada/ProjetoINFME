import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Doente, Sintoma, Avaliacao, COR_LABEL } from '../../interfaces/models';

@Component({
  selector: 'app-triagem',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './triagem.component.html',
  styleUrl: './triagem.component.css'
})
export class TriagemComponent implements OnInit {
  doentes: Doente[] = [];
  sintomas: Sintoma[] = [];
  resultado: Avaliacao | null = null;

  modoDoente: 'existente' | 'novo' = 'existente';
  doenteId: string = '';
  novoDoente = { nome: '', idade: null as any, sexo: '', nProcesso: '' };

  sinaisVitais = { temperatura: null as any, frequenciaCardiaca: null as any, pressaoSistolica: null as any, pressaoDiastolica: null as any };
  sintomasSelecionados: string[] = [];
  notasTriagem: string = '';

  submitting = false;
  erroForm: string = '';

  corLabel = COR_LABEL;
  blocoMap: Record<string, number> = { vermelho:1, laranja:2, amarelo:3, verde:4, azul:5 };
  corIcon: Record<string, string> = { vermelho:'🔴', laranja:'🟠', amarelo:'🟡', verde:'🟢', azul:'🔵' };

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.apiService.getDoentes().subscribe(d => this.doentes = d);
    this.apiService.getSintomas().subscribe(s => this.sintomas = s);
  }

  isSelecionado(id: string): boolean { return this.sintomasSelecionados.includes(id); }

  toggleSintoma(id: string, event: any): void {
    if (event.target.checked) this.sintomasSelecionados.push(id);
    else this.sintomasSelecionados = this.sintomasSelecionados.filter(x => x !== id);
  }

  async submeter(): Promise<void> {
    this.erroForm = '';
    if (this.modoDoente === 'existente' && !this.doenteId) { this.erroForm = 'Seleciona um doente'; return; }
    if (this.modoDoente === 'novo' && (!this.novoDoente.nome || !this.novoDoente.idade || !this.novoDoente.sexo)) {
      this.erroForm = 'Preenche o nome, idade e sexo do doente'; return;
    }
    this.submitting = true;
    try {
      let id = this.doenteId;
      if (this.modoDoente === 'novo') {
        const d: any = await this.apiService.postDoente(this.novoDoente).toPromise();
        id = d._id;
      }
      const sv: any = {};
      if (this.sinaisVitais.temperatura)        sv.temperatura        = +this.sinaisVitais.temperatura;
      if (this.sinaisVitais.frequenciaCardiaca) sv.frequenciaCardiaca = +this.sinaisVitais.frequenciaCardiaca;
      if (this.sinaisVitais.pressaoSistolica)   sv.pressaoSistolica   = +this.sinaisVitais.pressaoSistolica;
      if (this.sinaisVitais.pressaoDiastolica)  sv.pressaoDiastolica  = +this.sinaisVitais.pressaoDiastolica;

      const av: any = await this.apiService.postAvaliacao({
        doenteId: id, sintomasIds: this.sintomasSelecionados, sinaisVitais: sv, notasTriagem: this.notasTriagem
      }).toPromise();
      this.resultado = av;
    } catch (e: any) {
      this.erroForm = e.error?.message ?? 'Erro ao realizar triagem';
    }
    this.submitting = false;
  }

  resetar(): void {
    this.resultado = null; this.doenteId = ''; this.sintomasSelecionados = []; this.notasTriagem = '';
    this.sinaisVitais = { temperatura: null, frequenciaCardiaca: null, pressaoSistolica: null, pressaoDiastolica: null };
    this.novoDoente = { nome: '', idade: null, sexo: '', nProcesso: '' };
  }

  classeGravidade(g: number): string {
    return { 5: 'grav-5', 4: 'grav-4', 3: 'grav-3', 2: 'grav-2', 1: 'grav-1' }[g] ?? '';
  }
}