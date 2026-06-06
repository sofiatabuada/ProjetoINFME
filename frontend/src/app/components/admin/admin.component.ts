import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Utilizador, Bloco } from '../../interfaces/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  utilizadores: Utilizador[] = [];
  blocos: Bloco[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getUtilizadores().subscribe({
      next: u => { this.utilizadores = u; this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.apiService.getBlocos().subscribe(b => this.blocos = b);
  }

  countRole(role: string): number {
    return this.utilizadores.filter(u => u.role === role).length;
  }

}
