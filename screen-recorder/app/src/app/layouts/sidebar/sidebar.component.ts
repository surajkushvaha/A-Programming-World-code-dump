import { CommonModule } from '@angular/common';
import { Component, ViewChild, ViewContainerRef, ChangeDetectionStrategy } from '@angular/core';
import { SidebarHomeComponent } from "../../components/sidebar/sidebar-home/sidebar-home.component";
import { SidebarRecordingsComponent } from "../../components/sidebar/sidebar-recordings/sidebar-recordings.component";
import { SidebarSettingsComponent } from "../../components/sidebar/sidebar-settings/sidebar-settings.component";
import { SidebarThemesComponent } from "../../components/sidebar/sidebar-themes/sidebar-themes.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    SidebarHomeComponent,
    SidebarRecordingsComponent,
    SidebarSettingsComponent,
    SidebarThemesComponent,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  isSidebarOpen: boolean = true;
  menuList: {
    name: string;
    icon: string;
    component: any;
    isActive: boolean;
  }[] = [];
  @ViewChild('dynamicComponentContainer', {
    read: ViewContainerRef,
    static: true,
  })
  dynamicComponentContainer!: ViewContainerRef;

  ngOnInit() {
    this.menuList = [
      {
        name: 'Home',
        icon: 'fa-home',
        component: SidebarHomeComponent,
        isActive: true,
      },
      {
        name: 'Recordings',
        icon: 'fa-record-vinyl',
        component: SidebarRecordingsComponent,
        isActive: false,
      },
      {
        name: 'Theme',
        icon: 'fa-palette',
        component: SidebarThemesComponent,
        isActive: false,
      },
      {
        name: 'Settings',
        icon: 'fa-gear',
        component: SidebarSettingsComponent,
        isActive: false,
      },
    ];
    const storedActiveItem = sessionStorage.getItem('activeItem');
    const activeMenuItem =
      this.menuList.find((item) => item.name === storedActiveItem) ||
      this.menuList[0];
    this.onMenuClick(activeMenuItem, true);
  }

  onMenuClick(item: any,firstTimeLoad?:boolean) {
    if (!item.isActive || firstTimeLoad) {
      sessionStorage.setItem('activeItem',item.name);
      this.setActiveMenu(item);
      this.loadComponent(item.component);
    }
  }

  private loadComponent(component: any) {
    this.dynamicComponentContainer.clear();
    this.dynamicComponentContainer.createComponent(component);
  }

  private setActiveMenu(activeItem: any) {
    this.menuList.forEach((item) => (item.isActive = false));
    activeItem.isActive = true;
  }

  getTitle() {
    return this.menuList.find((item) => item.isActive)?.name;
  }
}
