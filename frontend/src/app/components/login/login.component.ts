import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  erroLogin: boolean = false;
  loading: boolean = false;

  constructor(private apiService: ApiService, private router: Router) {}

  login(): void {
    if (!this.email || !this.password) { this.erroLogin = true; return; }

    this.loading = true;
    this.erroLogin = false;

    this.apiService.login(this.email, this.password).subscribe({
      next: (response) => {
        // Guardar token em sessionStorage (igual ao projeto de referência)
        sessionStorage.setItem('token', response.token);
        // Redirecionar conforme o role
        const rotaMap: Record<string, string> = {
          admin:             '/admin',
          enfermeiro_triagem: '/triagem',
          medico_bloco:      '/bloco',
          enfermeiro_bloco:  '/bloco',
          medico_exames:     '/exames',
        };
        this.router.navigate([rotaMap[response.role] ?? '/dashboard']);
      },
      error: () => {
        this.erroLogin = true;
        this.loading = false;
      }
    });
  }

  preencherLogin(email: string, password: string): void {
    this.email = email;
    this.password = password;
    this.login();
  }
}
