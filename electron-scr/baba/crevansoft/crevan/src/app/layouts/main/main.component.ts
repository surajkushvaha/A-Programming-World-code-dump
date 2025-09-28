import { Component } from '@angular/core';
import { ISideMenu } from '../../../interfaces/sidemenu.interfaces';
import { sideMenu } from '../../../data/sidemenu.data';

@Component({
  selector: 'app-main',
  standalone: false,

  templateUrl: './main.component.html',
  styleUrl: './main.component.scss'
})
export class MainComponent {
  public sideMenuItems: ISideMenu[] = sideMenu;
}
