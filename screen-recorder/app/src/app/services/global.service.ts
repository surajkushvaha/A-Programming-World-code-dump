import { Injectable } from '@angular/core';
import { APP_CONSTANT } from '../constants/app.constant';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  selectedTheme: string =
    localStorage.getItem('theme') || APP_CONSTANT.THEMES.LIGHT;
  selectedMode: string = localStorage.getItem('mode') || 'light';

  isDarkModeOn = this.selectedMode === 'dark';

  constructor() {
    console.log(this.selectedTheme);
    this.updateBodyClass();
  }

  changeTheme(theme: string) {
    localStorage.setItem('theme', theme);
    this.selectedTheme = theme;
    this.updateBodyClass();
  }

  changeMode() {
    if (this.selectedMode === 'light') {
      localStorage.setItem('mode', 'dark');
      this.selectedMode = 'dark';
      this.isDarkModeOn = true;
    } else {
      localStorage.setItem('mode', 'light');
      this.selectedMode = 'light';
      this.isDarkModeOn = false;
    }
    this.updateBodyClass();
  }

  private updateBodyClass() {
    document.body.setAttribute(
      'class',
      `${this.selectedTheme}-theme ${this.selectedMode}-mode`
    );
  }
}
