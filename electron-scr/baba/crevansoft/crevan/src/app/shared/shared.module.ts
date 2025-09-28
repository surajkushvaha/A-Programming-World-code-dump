import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PageNotFoundComponent } from './components/';
import { WebviewDirective } from './directives/';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { RouterModule } from '@angular/router';
import { IconComponent } from './components/icon/icon.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { FileUploaderComponent } from './components/file-uploader/file-uploader.component';

@NgModule({
  declarations: [PageNotFoundComponent, WebviewDirective, SidebarComponent, IconComponent, FileUploaderComponent],
  imports: [CommonModule, FormsModule, RouterModule],
  exports: [WebviewDirective, FormsModule, SidebarComponent, FileUploaderComponent, IconComponent],
  providers: [provideHttpClient(withInterceptorsFromDi())]
})
export class SharedModule { }
