import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  QueryList,
  ViewChildren,
  Renderer2,
  OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { AccessibilityService } from '../../services/accessibility.service';
import { HandleupdownkeyDirective } from '../../directive/handleupdownkey.directive';

export interface ContextmenuOptions {
  label?: string;
  onClick?: () => void;
  icon?: string;
  disabled?: boolean;
  subItems?: ContextmenuOptions[];
  hasSubMenu?: boolean;
  divider?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-contextmenu',
  imports: [CommonModule, HandleupdownkeyDirective],
  templateUrl: './contextmenu.component.html',
  styleUrl: './contextmenu.component.scss',
})
export class ContextmenuComponent implements AfterViewInit, OnDestroy {
  @Input() menuItems: ContextmenuOptions[] = [];
  @Input() maxLevel: number = 3;
  @Input() maxItems: number = 15;

  @ViewChildren('submenuTrigger') submenuTriggers!: QueryList<ElementRef>;

  private observer?: IntersectionObserver;

  constructor(private readonly renderer: Renderer2, private readonly accessiblityService: AccessibilityService) { }

  ngAfterViewInit(): void {
    this.setupIntersectionObserver();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /**
   * Observes submenu elements to adjust their position if they overflow the viewport.
   */
  private setupIntersectionObserver(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          const el = target as HTMLElement;
          this.renderer.setStyle(el, 'left', isIntersecting ? '100%' : 'auto');
          this.renderer.setStyle(el, 'right', isIntersecting ? 'auto' : '100%');
        });
      },
      {
        root: document.body,
        threshold: 1.0,
      }
    );

    this.submenuTriggers.forEach((trigger) => {
      const submenu = trigger.nativeElement.querySelector('.context-menu');
      if (submenu) {
        this.observer!.observe(submenu);
      }
    });
  }

  /**
   * Fallback position logic for hover/focus events.
   */
  handleSubmenuPosition(event: Event): void {
    const li = (event.currentTarget as HTMLElement).closest('li');
    const submenu = li?.querySelector('ul.context-menu') as HTMLElement;
    if (!submenu) return;

    const eventType = event.type;

    if (eventType === 'mouseleave' || eventType === 'focusout') {
      setTimeout(() => {
        const activeEl = document.activeElement as HTMLElement;
        if (
          !li?.contains(activeEl) &&
          !submenu.contains(activeEl) &&
          !li?.matches(':hover') &&
          !submenu.matches(':hover')
        ) {
          this.renderer.setStyle(submenu, 'display', 'none');
        }
      }, 200);
      return;
    }

    this.renderer.setStyle(submenu, 'display', 'block');
    this.renderer.setStyle(submenu, 'top', '0');
    this.renderer.setStyle(submenu, 'left', '');
    this.renderer.setStyle(submenu, 'right', '');
    if (!li) return;
    const liRect = li.getBoundingClientRect();
    const submenuRect = submenu.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    if (liRect.right + submenuRect.width > viewportWidth) {
      this.renderer.setStyle(submenu, 'left', 'auto');
      this.renderer.setStyle(submenu, 'right', '100%');
    } else {
      this.renderer.setStyle(submenu, 'left', '100%');
      this.renderer.setStyle(submenu, 'right', 'auto');
    }
  }

  /**
   * Handles keyboard navigation and accessibility.
   */
  handleKeydown(event: KeyboardEvent, item: ContextmenuOptions): void {
    const target = event.target as HTMLElement;
    if (!target) return;
    switch (event.key) {
      case 'Enter':
        if (!item.disabled && item.onClick) item.onClick();
        break;
      // case 'ArrowDown':
      //   event.preventDefault();
      //   this.accessiblityService.handleUPDOWNArrowKey(target as HTMLElement, 'down');
      //   break;
      // case 'ArrowUp':
      //   event.preventDefault();
      //   this.accessiblityService.handleUPDOWNArrowKey(target as HTMLElement, 'up');
      //   break;
      case 'ArrowRight': {
        if (item.subItems?.length) {
          const submenu = target
            .closest('li')
            ?.querySelector(':scope > ul.context-menu') as HTMLElement;
          this.accessiblityService.focusFirstElement(submenu);
        }
        break;
      }
      case 'ArrowLeft':{
        const parentItem = target
          .closest('ul.context-menu')
          ?.parentElement
          ?.closest('li')
          ?.querySelector('a') as HTMLElement;
        parentItem?.focus();
        break;
      }
      case 'Escape':{
        target.blur();
        break;
      }
      case 'Tab':{
        event.preventDefault(); // trap focus
        break;
      }
    }
  }
}
