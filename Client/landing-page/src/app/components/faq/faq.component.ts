import { HttpClientModule } from '@angular/common/http';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { Component, Input, ViewEncapsulation } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FaqData } from '../../interfaces/app.interface';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, MatIconModule, HttpClientModule],
  providers: [MatIconRegistry],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
})
export class FaqComponent {
  @Input() faqConstants!: FaqData;
  constructor(iconRegistry: MatIconRegistry, sanitizer: DomSanitizer) {
    iconRegistry.addSvgIcon(
      'close',
      sanitizer.bypassSecurityTrustResourceUrl('/icons/close.svg'))
    iconRegistry.addSvgIcon(
      'arrow-down-outline',
      sanitizer.bypassSecurityTrustResourceUrl('/icons/arrow-down-outline.svg')
    )
  }
}
