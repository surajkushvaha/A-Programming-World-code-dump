import { Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ISideMenu } from '../../../../interfaces/sidemenu.interfaces';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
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
