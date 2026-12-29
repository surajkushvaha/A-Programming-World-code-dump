import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { HandleupdownkeyDirective } from '../../directive/handleupdownkey.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar',
  imports: [CommonModule, RouterModule, HandleupdownkeyDirective],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  @Output() sidebarClosed: EventEmitter<boolean> = new EventEmitter<boolean>();
  isMenuClosed = false;
  menuItems:{name: string, icon: string, route: string}[] = [
    { name: 'Home', icon: 'iconoir-home', route: '/home' },
    { name: 'Create', icon: 'iconoir-movie', route: '/create' },
    { name: 'Settings', icon: 'iconoir-settings', route: '/settings' },
    { name: 'Profile', icon: 'iconoir-user', route: '/profile' },
    { name: 'Messages', icon: 'iconoir-message', route: '/messages' },
    {
      name: 'Notifications',
      icon: 'iconoir-bell-notification',
      route: '/notifications',
    },
  ];
  public currentUrl = '/home';
  private readonly subscription: Subscription = new Subscription();
  constructor(public router: Router) { }
  ngOnInit() {
    this.subscription.add(
      this.router.events.subscribe((e) => {
        if (e instanceof NavigationEnd) {
          this.currentUrl = e.url;
        }
      })
    );
  }
  toggleMenu() {
    this.isMenuClosed = !this.isMenuClosed;
    this.sidebarClosed.emit(this.isMenuClosed);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
