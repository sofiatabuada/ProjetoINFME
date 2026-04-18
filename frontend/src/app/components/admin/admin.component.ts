import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonCardComponent } from '../button-card/button-card.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, ButtonCardComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent {}
