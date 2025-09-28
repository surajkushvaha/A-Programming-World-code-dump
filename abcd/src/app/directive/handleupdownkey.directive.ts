import { Directive, HostListener } from '@angular/core';
import { AccessibilityService } from '../services/accessibility.service';

@Directive({
  selector: '[appHandleupdownkey]',
  standalone: true
})
export class HandleupdownkeyDirective {

  constructor(private readonly accessibilityService: AccessibilityService) { }

  @HostListener('keydown.ArrowUp', ['$event'])
  handleUpKey(event: KeyboardEvent) {
    event.preventDefault();
    this.accessibilityService.handleUPDOWNArrowKey(event.target as HTMLElement, 'up');
  }

  @HostListener('keydown.ArrowDown', ['$event'])
  handleDownKey(event: KeyboardEvent) {
    event.preventDefault();
    this.accessibilityService.handleUPDOWNArrowKey(event.target as HTMLElement, 'down');
  }
}
