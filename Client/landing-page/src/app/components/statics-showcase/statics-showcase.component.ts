import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { StaticsData } from '../../interfaces/app.interface';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-statics-showcase',
  standalone: true,
  imports: [MatIconModule, CommonModule, HttpClientModule],
  providers: [MatIconRegistry],
  templateUrl: './statics-showcase.component.html',
  styleUrl: './statics-showcase.component.scss'
})
export class StaticsShowcaseComponent {
  @Input() statics!: StaticsData;
  constructor(private iconRegistry: MatIconRegistry, private sanitizer: DomSanitizer, private cdr: ChangeDetectorRef) {
    this.statics?.cards?.forEach((item: any) => {
      this.iconRegistry.addSvgIcon(
        item.icon,
        this.sanitizer.bypassSecurityTrustResourceUrl(`/icons/${item.icon}.svg`));
    })
  }
  ngOnInit() {
    this.statics?.cards?.forEach((item: any) => {
      this.iconRegistry.addSvgIcon(
        item.icon,
        this.sanitizer.bypassSecurityTrustResourceUrl(`/icons/${item.icon}.svg`));
    })
    this.cdr.detectChanges();
  }
}
