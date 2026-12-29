import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ISideMenu } from '../../../interfaces/sidemenu.interfaces';
import { sideMenu } from '../../../data/sidemenu.data';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-main',
  standalone: false,

  templateUrl: './main.component.html',
  styleUrl: './main.component.scss'
})
export class MainComponent {
  public sideMenuItems: ISideMenu[] = sideMenu;
}
