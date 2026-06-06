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

  tabAtiva = 1;

  modoDoente: 'existente' | 'novo' = 'existente';
  nUtenteSearch = '';
  novoDoente = {
    nome: '', idade: null as any, sexo: '', nProcesso: '',
    nif: '', nUtente: '', nBI: ''
  };

  sinaisVitais = {
    temperatura: null as any, frequenciaCardiaca: null as any,
    pressaoSistolica: null as any, pressaoDiastolica: null as any,
    saturacaoOxigenio: null as any
  };
  sintomasSelecionados: string[] = [];
  notasTriagem = '';

  submitting = false;
  erroForm = '';

  corLabel = COR_LABEL;
  blocoMap: Record<string, number> = { vermelho:1, laranja:2, amarelo:3, verde:4, azul:5 };
  corIcon:  Record<string, string>  = { vermelho:'🔴', laranja:'🟠', amarelo:'🟡', verde:'🟢', azul:'🔵' };

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.apiService.getDoentes().subscribe(d => this.doentes = d);
    this.apiService.getSintomas().subscribe(s => this.sintomas = s);
  }

  private is9Digits(v: string): boolean { return /^\d{9}$/.test(v); }

  get nUtenteSearchValido(): boolean  { return this.is9Digits(this.nUtenteSearch.trim()); }
  get nifNovoValido(): boolean        { return !this.novoDoente.nif    || this.is9Digits(this.novoDoente.nif); }
  get nUtenteNovoValido(): boolean    { return !this.novoDoente.nUtente || this.is9Digits(this.novoDoente.nUtente); }
  get nBINovoValido(): boolean        { return !this.novoDoente.nBI    || this.is9Digits(this.novoDoente.nBI); }

  get doenteEncontrado(): Doente | null {
    const v = this.nUtenteSearch.trim();
    if (!this.is9Digits(v)) return null;
    return this.doentes.find(d => d.nUtente === v) ?? null;
  }

  irParaTab(n: number): void {
    if (n === 2 && !this.validarTab1()) return;
    this.erroForm = '';
    this.tabAtiva = n;
  }

  validarTab1(): boolean {
    if (this.modoDoente === 'existente') {
      if (!this.nUtenteSearch.trim())    { this.erroForm = 'Introduz o nº de utente'; return false; }
      if (!this.nUtenteSearchValido)     { this.erroForm = 'O nº de utente deve ter exactamente 9 dígitos'; return false; }
      if (!this.doenteEncontrado)        { this.erroForm = 'Nenhum doente encontrado com esse nº de utente'; return false; }
    }
    if (this.modoDoente === 'novo') {
      if (!this.novoDoente.nome || !this.novoDoente.idade || !this.novoDoente.sexo) {
        this.erroForm = 'Preenche o nome, idade e sexo do doente'; return false;
      }
      if (!this.nUtenteNovoValido) { this.erroForm = 'O nº de utente deve ter exactamente 9 dígitos'; return false; }
      if (!this.nifNovoValido)     { this.erroForm = 'O NIF deve ter exactamente 9 dígitos'; return false; }
      if (!this.nBINovoValido)     { this.erroForm = 'O nº de BI deve ter exactamente 9 dígitos'; return false; }
    }
    return true;
  }

  readonly categoriaIcone: Record<string, string> = {
    'Cardiovascular':    'fas fa-heart',
    'Neurológico':       'fas fa-brain',
    'Respiratório':      'fas fa-lungs',
    'Trauma':            'fas fa-band-aid',
    'Geral':             'fas fa-thermometer-half',
    'Gastrointestinal':  'fas fa-stomach',
    'ORL':               'fas fa-head-side',
    'Musculoesquelético':'fas fa-bone',
  };

  get categorias(): string[] {
    return [...new Set(this.sintomas.map(s => s.categoria))].sort();
  }

  sintomasPorCategoria(cat: string) {
    return this.sintomas.filter(s => s.categoria === cat);
  }

  selecionadosPorCategoria(cat: string): number {
    return this.sintomasPorCategoria(cat).filter(s => this.sintomasSelecionados.includes(s._id)).length;
  }

  isSelecionado(id: string): boolean { return this.sintomasSelecionados.includes(id); }

  toggleSintoma(id: string, event: any): void {
    if (event.target.checked) this.sintomasSelecionados.push(id);
    else this.sintomasSelecionados = this.sintomasSelecionados.filter(x => x !== id);
  }

  async submeter(): Promise<void> {
    this.erroForm = '';
    if (!this.validarTab1()) { this.tabAtiva = 1; return; }
    this.submitting = true;
    try {
      let id: string;
      if (this.modoDoente === 'existente') {
        id = this.doenteEncontrado!._id;
      } else {
        const d: any = await this.apiService.postDoente(this.novoDoente).toPromise();
        id = d._id;
      }
      const sv: any = {};
      if (this.sinaisVitais.temperatura)        sv.temperatura        = +this.sinaisVitais.temperatura;
      if (this.sinaisVitais.frequenciaCardiaca) sv.frequenciaCardiaca = +this.sinaisVitais.frequenciaCardiaca;
      if (this.sinaisVitais.pressaoSistolica)   sv.pressaoSistolica   = +this.sinaisVitais.pressaoSistolica;
      if (this.sinaisVitais.pressaoDiastolica)  sv.pressaoDiastolica  = +this.sinaisVitais.pressaoDiastolica;
      if (this.sinaisVitais.saturacaoOxigenio)  sv.saturacaoOxigenio  = +this.sinaisVitais.saturacaoOxigenio;

      const av: any = await this.apiService.postAvaliacao({
        doenteId: id, sintomasIds: this.sintomasSelecionados,
        sinaisVitais: sv, notasTriagem: this.notasTriagem
      }).toPromise();
      this.resultado = av;
    } catch (e: any) {
      this.erroForm = e.error?.message ?? 'Erro ao realizar triagem';
    }
    this.submitting = false;
  }

  resetar(): void {
    this.resultado = null; this.tabAtiva = 1;
    this.nUtenteSearch = ''; this.modoDoente = 'existente';
    this.sintomasSelecionados = []; this.notasTriagem = '';
    this.sinaisVitais = { temperatura: null, frequenciaCardiaca: null, pressaoSistolica: null, pressaoDiastolica: null, saturacaoOxigenio: null };
    this.novoDoente = { nome: '', idade: null, sexo: '', nProcesso: '', nif: '', nUtente: '', nBI: '' };
  }

  classeGravidade(g: number): string {
    return ({ 5: 'grav-5', 4: 'grav-4', 3: 'grav-3', 2: 'grav-2', 1: 'grav-1' } as any)[g] ?? '';
  }
}
