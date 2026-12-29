import { Component, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavigationItem {
  label: string;
  route: string;
  icon?: string;
  badge?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  navigationItems = signal<NavigationItem[]>([
    { label: 'Home', route: '/', icon: '🏠' },
    { label: 'Apps', route: '/apps', icon: '📱' },
    { label: 'Workflows', route: '/workflows', icon: '⚡' },
    { label: 'Logs', route: '/logs', icon: '📋' },
    { label: 'Settings', route: '/settings', icon: '⚙️' }
  ]);
}
