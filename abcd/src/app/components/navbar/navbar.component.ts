import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { OverlayDirective } from '../../directive/overlay.directive';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-navbar',
  imports: [OverlayDirective, CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  currentUrl: string = '';
  @Input() isMenuClosed: boolean = false;
  @Input() menuItems: { name: string; icon: string; route?: string } [] = [];
  
}
