import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Utilizador, Doente, Bloco, Sintoma, Avaliacao, Exame, Diagnostico } from '../interfaces/models';

const BASE = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // ── Login ─────────────────────────────────────────────────
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${BASE}/login`, { email, password });
  }

  // ── Utilizadores ──────────────────────────────────────────
  getUtilizadores(): Observable<Utilizador[]>                   { return this.http.get<Utilizador[]>(`${BASE}/utilizadores`); }
  postUtilizador(data: any): Observable<Utilizador>             { return this.http.post<Utilizador>(`${BASE}/utilizadores`, data); }
  putUtilizador(id: string, data: any): Observable<Utilizador>  { return this.http.put<Utilizador>(`${BASE}/utilizadores/${id}`, data); }
  deleteUtilizador(id: string): Observable<any>                 { return this.http.delete(`${BASE}/utilizadores/${id}`); }

  // ── Doentes ───────────────────────────────────────────────
  getDoentes(nome?: string): Observable<Doente[]> {
    let params = new HttpParams();
    if (nome) params = params.set('nome', nome);
    return this.http.get<Doente[]>(`${BASE}/doentes`, { params });
  }
  getDoente(id: string): Observable<Doente>                    { return this.http.get<Doente>(`${BASE}/doentes/${id}`); }
  postDoente(data: any): Observable<Doente>                    { return this.http.post<Doente>(`${BASE}/doentes`, data); }
  putDoente(id: string, data: any): Observable<Doente>         { return this.http.put<Doente>(`${BASE}/doentes/${id}`, data); }
  deleteDoente(id: string): Observable<any>                    { return this.http.delete(`${BASE}/doentes/${id}`); }

  // ── Blocos ────────────────────────────────────────────────
  getBlocos(): Observable<Bloco[]>                              { return this.http.get<Bloco[]>(`${BASE}/blocos`); }
  putBloco(id: string, data: any): Observable<Bloco>           { return this.http.put<Bloco>(`${BASE}/blocos/${id}`, data); }

  // ── Sintomas ──────────────────────────────────────────────
  getSintomas(): Observable<Sintoma[]>                          { return this.http.get<Sintoma[]>(`${BASE}/sintomas`); }
  postSintoma(data: any): Observable<Sintoma>                   { return this.http.post<Sintoma>(`${BASE}/sintomas`, data); }
  putSintoma(id: string, data: any): Observable<Sintoma>        { return this.http.put<Sintoma>(`${BASE}/sintomas/${id}`, data); }
  deleteSintoma(id: string): Observable<any>                    { return this.http.delete(`${BASE}/sintomas/${id}`); }

  // ── Avaliações ────────────────────────────────────────────
  getListaEspera(): Observable<Avaliacao[]>                     { return this.http.get<Avaliacao[]>(`${BASE}/avaliacoes/lista-espera`); }
  getAvaliacoesPorBloco(blocoId: string): Observable<Avaliacao[]> { return this.http.get<Avaliacao[]>(`${BASE}/avaliacoes/bloco/${blocoId}`); }
  getAvaliacoes(filtros?: any): Observable<Avaliacao[]> {
    let params = new HttpParams();
    if (filtros?.estado)     params = params.set('estado', filtros.estado);
    if (filtros?.corTriagem) params = params.set('corTriagem', filtros.corTriagem);
    return this.http.get<Avaliacao[]>(`${BASE}/avaliacoes`, { params });
  }
  getAvaliacao(id: string): Observable<Avaliacao>               { return this.http.get<Avaliacao>(`${BASE}/avaliacoes/${id}`); }
  postAvaliacao(data: any): Observable<Avaliacao>               { return this.http.post<Avaliacao>(`${BASE}/avaliacoes`, data); }
  patchEstado(id: string, estado: string): Observable<Avaliacao>{ return this.http.patch<Avaliacao>(`${BASE}/avaliacoes/${id}/estado`, { estado }); }
  getAvaliacaoXML(id: string): Observable<Blob>                 { return this.http.get(`${BASE}/avaliacoes/${id}/xml`, { responseType: 'blob' }); }

  // ── Exames ────────────────────────────────────────────────
  getExamesPendentes(): Observable<Exame[]>                     { return this.http.get<Exame[]>(`${BASE}/exames/pendentes`); }
  getExamesPorAvaliacao(aid: string): Observable<Exame[]>       { return this.http.get<Exame[]>(`${BASE}/exames/avaliacao/${aid}`); }
  postExame(data: any): Observable<Exame>                       { return this.http.post<Exame>(`${BASE}/exames`, data); }
  patchResultado(id: string, data: any): Observable<Exame>      { return this.http.patch<Exame>(`${BASE}/exames/${id}/resultado`, data); }

  // ── Diagnósticos ──────────────────────────────────────────
  getDiagnostico(aid: string): Observable<Diagnostico>          { return this.http.get<Diagnostico>(`${BASE}/diagnosticos/avaliacao/${aid}`); }
  postDiagnostico(data: any): Observable<Diagnostico>           { return this.http.post<Diagnostico>(`${BASE}/diagnosticos`, data); }
  putDiagnostico(id: string, data: any): Observable<Diagnostico>{ return this.http.put<Diagnostico>(`${BASE}/diagnosticos/${id}`, data); }
}
