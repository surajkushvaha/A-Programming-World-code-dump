import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Sidebar, Footer],
  templateUrl: './main.html',
  styleUrl: './main.scss'
})
export class Main {
  // Component logic can be added here
}
