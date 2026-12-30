import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { APP_CONSTANTS } from '../../../app.constants';
import { CommonModule } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, MatIconModule, HttpClientModule],
  templateUrl: './footer.component.html',
  providers: [MatIconRegistry],
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  readonly appConstants = APP_CONSTANTS;
  constructor(iconRegistry: MatIconRegistry, sanitizer: DomSanitizer) {
    this.appConstants.FOOTER.socials.forEach((item) => {
      iconRegistry.addSvgIcon(
        item.icon,
        sanitizer.bypassSecurityTrustResourceUrl(`/icons/${item.icon}.svg`));
    })
  }
}
