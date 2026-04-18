import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Avaliacao, Exame, Diagnostico, COR_LABEL, ESTADO_LABEL } from '../../interfaces/models';

@Component({
  selector: 'app-bloco',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bloco.component.html',
  styleUrl: './bloco.component.css'
})
export class BlocoComponent implements OnInit {
  avaliacoes: Avaliacao[] = [];
  selecionada: Avaliacao | null = null;
  exames: Exame[] = [];
  diagnostico: Diagnostico | null = null;
  loading = true;
  blocoId = '';
  role = '';

  // Modal exames
  mostrarModalExame = false;
  erroExame = '';
  gravandoExame = false;
  formExame = { contextoClinico: '' };

  // Exames pré-definidos por categoria
  catalogoExames: { categoria: string; exames: string[] }[] = [
    {
      categoria: 'Análises Clínicas',
      exames: ['Hemograma completo', 'Bioquímica geral', 'Coagulação (INR/TP)', 'PCR (Proteína C Reativa)', 'Troponina', 'D-Dímero', 'Glicemia', 'Gasimetria arterial', 'Lactato', 'Ureia e Creatinina', 'Ionograma', 'Função hepática (TGO/TGP)', 'Urocultura', 'Sumária de urina']
    },
    {
      categoria: 'Imagiologia',
      exames: ['RX Tórax', 'RX Abdómen', 'RX Coluna', 'RX Membros', 'Ecografia abdominal', 'Ecografia pélvica', 'TAC Crânio', 'TAC Tórax', 'TAC Abdómen e Pélvis', 'TAC Coluna', 'RM Crânio', 'RM Coluna']
    },
    {
      categoria: 'Cardiologia',
      exames: ['ECG (Eletrocardiograma)', 'Ecocardiograma', 'Holter 24h', 'Monitorização contínua']
    },
    {
      categoria: 'Microbiologia',
      exames: ['Hemocultura', 'Cultura de expetoração', 'Pesquisa de SARS-CoV-2', 'Pesquisa de Gripe A/B', 'Pesquisa de Streptococcus']
    },
  ];

  examesSelecionados: string[] = [];
  examePersonalizado: string = '';

  // Modal diagnóstico
  mostrarModalDiag = false;
  erroDiag = '';
  gravandoDiag = false;
  formDiag: any = {
    diagnosticoClinico: '', tipoDestino: '',
    notasAlta: '', prescricao: '',
    servicoInternamento: '', motivoInternamento: '',
    medicacaoIV: '', tratamentos: '', observacoes: ''
  };

  corLabel = COR_LABEL;
  estadoLabel = ESTADO_LABEL;
  destinoLabel: Record<string, string> = {
    alta: 'Alta', internamento: 'Internamento',
    transferencia: 'Transferência', aguarda_exames: 'Aguarda Exames'
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    const token = sessionStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.blocoId = payload.blocoId ?? '';
      this.role = payload.role;
    }
    this.carregar();
  }

  carregar(): void {
    if (!this.blocoId) { this.loading = false; return; }
    this.loading = true;
    this.apiService.getAvaliacoesPorBloco(this.blocoId).subscribe({
      next: a => { this.avaliacoes = a; this.loading = false; },
      error: () => this.loading = false
    });
  }

  selecionarDoente(a: Avaliacao): void {
    this.selecionada = a;
    this.exames = []; this.diagnostico = null;
    this.apiService.getExamesPorAvaliacao(a._id).subscribe(e => this.exames = e);
    this.apiService.getDiagnostico(a._id).subscribe({ next: d => this.diagnostico = d, error: () => {} });
    this.apiService.patchEstado(a._id, 'no_bloco').subscribe();
  }

  abrirModalExame(): void {
    this.examesSelecionados = [];
    this.examePersonalizado = '';
    this.formExame.contextoClinico = '';
    this.erroExame = '';
    this.mostrarModalExame = true;
  }

  toggleExame(nome: string, event: any): void {
    if (event.target.checked) {
      this.examesSelecionados.push(nome);
    } else {
      this.examesSelecionados = this.examesSelecionados.filter(e => e !== nome);
    }
  }

  isExameSelecionado(nome: string): boolean {
    return this.examesSelecionados.includes(nome);
  }

  adicionarPersonalizado(): void {
    const nome = this.examePersonalizado.trim();
    if (nome && !this.examesSelecionados.includes(nome)) {
      this.examesSelecionados.push(nome);
      this.examePersonalizado = '';
    }
  }

  removerExame(nome: string): void {
    this.examesSelecionados = this.examesSelecionados.filter(e => e !== nome);
  }

  pedirExames(): void {
    this.erroExame = '';
    if (this.examesSelecionados.length === 0) { this.erroExame = 'Seleciona pelo menos um exame'; return; }
    this.gravandoExame = true;
    this.apiService.postExame({
      avaliacaoId: this.selecionada!._id,
      examesSolicitados: this.examesSelecionados,
      contextoClinico: this.formExame.contextoClinico
    }).subscribe({
      next: ex => {
        this.exames.push(ex);
        this.gravandoExame = false;
        this.mostrarModalExame = false;
      },
      error: e => { this.erroExame = e.error?.message ?? 'Erro'; this.gravandoExame = false; }
    });
  }

  guardarDiagnostico(): void {
    this.erroDiag = '';
    if (!this.formDiag.diagnosticoClinico || !this.formDiag.tipoDestino) {
      this.erroDiag = 'Diagnóstico e destino são obrigatórios'; return;
    }
    this.gravandoDiag = true;
    this.apiService.postDiagnostico({ avaliacaoId: this.selecionada!._id, ...this.formDiag }).subscribe({
      next: d => {
        this.diagnostico = d;
        this.gravandoDiag = false;
        this.mostrarModalDiag = false;
        this.carregar();
      },
      error: e => { this.erroDiag = e.error?.message ?? 'Erro'; this.gravandoDiag = false; }
    });
  }

  exportarXML(id: string): void {
    this.apiService.getAvaliacaoXML(id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `avaliacao_${id}.xml`; a.click();
      URL.revokeObjectURL(url);
    });
  }
}