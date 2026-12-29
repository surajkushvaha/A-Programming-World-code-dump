import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { APP_CONSTANTS } from '../../../app.constants';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  readonly appConstants = APP_CONSTANTS;
  activeItem = '/';
  constructor(private router: Router, private location: Location) {
    this.activeItem = this.location.path() || '/';
  }

  onMenuToggle(e: any) {
    const navlinks = document.querySelector(".navLinks");
    e.name = e.name === "menu" ? "close" : "menu";
    navlinks?.classList.toggle("left-[0%]");
  }

  onMenuClick(item: any) {
    this.activeItem = item.url;
    this.router.navigate([item.url]);
  }
}
