import { ɵPLATFORM_BROWSER_ID } from '@angular/common';
import {
  Directive,
  ElementRef,
  Renderer2,
  Input,
  AfterViewInit,
  Injectable,
} from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';


@Directive({
  selector: '[appReadMore]',
  standalone: true
})
export class ReadMoreDirective implements AfterViewInit {

  @Input() appReadMore: number = 3; // Number of lines to display
  private isExpanded = false; // State of content (expanded or truncated)
  private originalContent: string = ''; // Store the original content
  private truncatedContent: string = ''; // Store truncated content
  private button: HTMLElement | null = null; // Button element

  constructor(private el: ElementRef, private renderer: Renderer2) { }

  ngAfterViewInit(): void {
    this.originalContent = this.el.nativeElement.innerHTML;

    // Apply truncation and create the button
    this.truncateContent();
    this.createButton();
  }

  private truncateContent(): void {
    // Calculate line height

    const style = (window as any).getComputedStyle(this.el.nativeElement);
    const lineHeight = parseFloat(style.lineHeight || '20'); // Default to 20px if line height not specified
    const maxHeight = lineHeight * this.appReadMore; // Max height based on number of lines

    // Check if content exceeds max height
    if (this.el.nativeElement.scrollHeight > maxHeight) {
      this.renderer.setStyle(this.el.nativeElement, 'overflow', 'hidden');
      this.renderer.setStyle(this.el.nativeElement, 'display', '-webkit-box');
      this.renderer.setStyle(
        this.el.nativeElement,
        '-webkit-line-clamp',
        this.appReadMore.toString()
      );
      this.renderer.setStyle(
        this.el.nativeElement,
        '-webkit-box-orient',
        'vertical'
      );
    }
  }

  private createButton(): void {
    if (!this.button) {
      this.button = this.renderer.createElement('button');
      this.renderer.setProperty(this.button, 'innerText', 'Read More');
      this.renderer.setStyle(this.button, 'marginTop', '8px');
      this.renderer.setStyle(this.button, 'cursor', 'pointer');
      this.renderer.setStyle(this.button, 'color', 'var(--primary-color)');

      const parent = this.el.nativeElement.parentNode;
      this.renderer.appendChild(parent, this.button);

      this.renderer.listen(this.button, 'click', () => {
        this.toggleContent();
      });
    }
  }

  private toggleContent(): void {
    this.isExpanded = !this.isExpanded;

    if (this.isExpanded) {
      // Show full content
      this.renderer.setStyle(this.el.nativeElement, '-webkit-line-clamp', 'unset');
      this.renderer.setProperty(this.button, 'innerText', 'Show Less');
    } else {
      // Truncate content again
      this.renderer.setStyle(
        this.el.nativeElement,
        '-webkit-line-clamp',
        this.appReadMore.toString()
      );
      this.renderer.setProperty(this.button, 'innerText', 'Learn More');
    }
  }
}
