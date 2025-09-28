import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HomeRoutingModule } from './home-routing.module';

import { HomeComponent } from './home.component';
import { SharedModule } from '../shared/shared.module';
import { MainComponent } from '../layouts/main/main.component';
import { SidebarComponent } from '../shared/components/sidebar/sidebar.component';

@NgModule({
  declarations: [HomeComponent, MainComponent],
  imports: [CommonModule, SharedModule, HomeRoutingModule],
  exports: [HomeComponent, MainComponent]
})
export class HomeModule { }
