import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-topbar',
  imports: [],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {
  isDarkMode = false;
  ngOnInit() {
    this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.changeTheme();
  }
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    this.changeTheme();
  }

  changeTheme() {
    document.body.setAttribute('class', this.isDarkMode ? 'dark' : 'light');
  }
}
