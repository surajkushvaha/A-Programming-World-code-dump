import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { ISideMenu } from '../../../../interfaces/sidemenu.interfaces';

@Component({
  selector: 'app-sidebar',
  standalone: false,

  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  @Input() data: ISideMenu[] = [];
  @ViewChild('nav') sidebar!: ElementRef<HTMLDivElement>;
  toggleMenu() {
    this.sidebar.nativeElement.classList.toggle('active');
  }

 
}
