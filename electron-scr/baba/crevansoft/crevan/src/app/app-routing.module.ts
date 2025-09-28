import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeRoutingModule } from './home/home-routing.module';
import { DetailRoutingModule } from './detail/detail-routing.module';
import { PageNotFoundComponent } from './shared/components';
import { RecorderRoutingModule } from './recorder/recorder-routing.module';
import { SettingsRoutingModule } from './settings/settings-routing.module';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: '**',
    component: PageNotFoundComponent
  }
];
@NgModule({
  imports: [RouterModule.forRoot(routes, {}), HomeRoutingModule, DetailRoutingModule, RecorderRoutingModule, SettingsRoutingModule],
  exports: [RouterModule]
})
export class AppRoutingModule { }
