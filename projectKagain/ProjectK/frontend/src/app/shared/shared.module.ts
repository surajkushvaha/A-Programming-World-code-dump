import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotFoundComponent } from './error/not-found/not-found.component';
import { ServerErrorComponent } from './error/server-error/server-error.component';
import { FooterComponent } from './layout/footer/footer.component';
import { HeaderComponent } from './layout/header/header.component';
import { SidepanelComponent } from './layout/sidepanel/sidepanel.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';
import { RouterModule } from '@angular/router';
@NgModule({
  declarations: [
    NotFoundComponent,
    ServerErrorComponent,
    FooterComponent,
    HeaderComponent,
    SidepanelComponent,
  ],
  imports: [CommonModule, RouterModule.forChild([]), FontAwesomeModule],
  exports: [
    NotFoundComponent,
    ServerErrorComponent,
    FooterComponent,
    HeaderComponent,
    SidepanelComponent,
  ],
})
export class SharedModule {
  constructor(library: FaIconLibrary) {
    library.addIconPacks(fas, far, fab); // Importing entire icon packs
  }
}
