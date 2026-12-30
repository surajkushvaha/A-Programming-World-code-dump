import { Component, ChangeDetectionStrategy } from '@angular/core';
import { APP_CONSTANT } from '../../../constants/app.constant';
import { CommonModule } from '@angular/common';
import { GlobalService } from '../../../services/global.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar-themes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar-themes.component.html',
  styleUrl: './sidebar-themes.component.scss'
})
export class SidebarThemesComponent {
  avaliableThemes = APP_CONSTANT.THEMES;
  themesList = Object.values(APP_CONSTANT.THEMES);
  isDarkModeOn: boolean;
  constructor(public globalService: GlobalService) {
    this.isDarkModeOn = this.globalService.isDarkModeOn;
  }

  changeTheme(theme: string) {
    this.globalService.changeTheme(theme);
  }

  changeMode() {
    this.globalService.changeMode();
  }
}
