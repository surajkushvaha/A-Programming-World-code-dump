import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MainComponent } from './layouts/main/main.component';
import { ElectronService, MediaServiceService, WindowServiceService } from './core/services';
import { TranslateModule } from '@ngx-translate/core';


@NgModule({
  declarations: [
    AppComponent,
    MainComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CommonModule,
    FormsModule, TranslateModule.forChild(),

  ],
  providers: [
    provideZoneChangeDetection(),WindowServiceService, ElectronService, MediaServiceService],
  bootstrap: [AppComponent]
})
export class AppModule { }
