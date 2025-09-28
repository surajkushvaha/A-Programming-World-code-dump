import { Component } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  email = localStorage.getItem('email');

  constructor(private authService: AuthService) { }

  signOut() {
      this.authService.signOut();
  }
}
