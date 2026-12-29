import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
   public menus = [
    {
      title: 'Dashboard',
      icon: 'fa-house',
      link: '/dashboard'
    },
    {
      title: 'Search',
      icon: 'fa-magnifying-glass',
      link: '/search'
    }
   ]
}
