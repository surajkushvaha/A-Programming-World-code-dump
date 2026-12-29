import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { Event, Router, RouterLink, NavigationEnd } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar',
  imports: [RouterLink],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  currentRoute = signal<string>('');
  sidebar = [
    {
      title: "Home",
      icon: "iconoir-home",
      route: "/home"
    },
    {
      title: "Search",
      icon: "iconoir-search",
      route: "/search"
    },
    {
      title: "Albums",
      icon: "iconoir-album",
      route: "/albums"
    },
    {
      title: "Favorites",
      icon: "iconoir-heart",
      route: "/favorites"
    },
    {
      title: "Downloads",
      icon: "iconoir-download",
      route: "/downloads"
    }
  ]

  constructor(private router: Router) { }

  ngOnInit() {
    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        this.currentRoute.set(event?.url);
      }
    });
  }

  isSidebarOpen = signal<boolean>(true);
  toggleSidebar() {
    this.isSidebarOpen.set(!this.isSidebarOpen());
  }
}
