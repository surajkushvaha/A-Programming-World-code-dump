import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, ElementRef, HostBinding, Input, ViewChild, ViewEncapsulation, OnChanges, ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss'
})
export class IconComponent implements OnChanges {
  @Input() src?: string;
  @Input() className?: string;
  @ViewChild('svgContainer', { static: true }) svgContainerRef!: ElementRef;
  @HostBinding('style.display') display = 'inline-flex';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) { }

  ngOnChanges() {
    console.log('src', this.src);
    if (!this.src) return;
    this.http.get(this.src, { responseType: 'text' }).subscribe((data) => {
      const div = this.svgContainerRef.nativeElement;
      if (div) {
        div.innerHTML = data;
        const svgElement = div.querySelector('svg');
        if (svgElement && this.className) {
          svgElement.classList.add(...this.className.split(' '));  // Add multiple classes
        }
      }
    });
    this.cdr.detectChanges(); // Force update
  }
}
