import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-button-card',
  standalone: true,
  imports: [],
  templateUrl: './button-card.component.html',
  styleUrl: './button-card.component.css'
})
export class ButtonCardComponent {
  @Input() icon!: string;
  @Input() label!: string;
  @Input() route!: string;

  constructor(private router: Router) {}

  onClick(): void {
    this.router.navigate([this.route]);
  }
}
