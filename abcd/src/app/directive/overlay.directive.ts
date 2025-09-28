import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Type,
  OnDestroy,
  OnInit,
  TemplateRef
} from '@angular/core';
import {  OverlayRef, OverlayService } from '../services/overlay.service';

@Directive({
  selector: '[appOverlay]',
  standalone: true
})
export class OverlayDirective implements OnInit, OnDestroy {
  @Input('appOverlay') content!: Type<any> | TemplateRef<any>;
  @Input() mode: 'dropdown' | 'tooltip' | 'modal' | 'contextmenu' | 'popover' = 'dropdown';
  @Input() data: any;
  @Input() overlayAutoClose: boolean = true;
  @Input() overlayEscClose: boolean = true;

  private overlayRef: { close: () => void; componentRef?: any; wrapper?: HTMLElement } | null = null;
  private lastEvent!: MouseEvent;

  constructor(
    private readonly overlayService: OverlayService,
    private readonly el: ElementRef<HTMLElement>
  ) { }

  ngOnInit() {
    const el = this.el.nativeElement;
    if (!el.hasAttribute('tabindex')) {
      el.setAttribute('tabindex', '0');
    }
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    if (['dropdown', 'modal', 'popover'].includes(this.mode)) {
      this.lastEvent = event;
      this.toggleOverlay();
    }
  }

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: MouseEvent) {
    if (this.mode === 'contextmenu') {
      event.preventDefault();
      this.lastEvent = event;
      this.toggleOverlay();
    }
  }

  @HostListener('mouseenter')
  onMouseEnter() {
    this.openTooltip();
  }

  @HostListener('focus', ['$event'])
  onFocus(event: FocusEvent) {
    this.openTooltip();
  }

  openTooltip() {
    if (this.mode === 'tooltip') {
      this.overlayRef = this.overlayService.open(
        this.content,
        {
          anchor: this.el.nativeElement,
          data: this.data ?? {},
          mode: 'tooltip'
      }
      );
    }
  }

  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent) {
    setTimeout(() => {
      const relatedTarget = event.relatedTarget as HTMLElement | null;

      const isInsideWrapper = this.overlayRef?.wrapper?.contains(relatedTarget ?? null);
      const isInsideActivator = this.el.nativeElement.contains(relatedTarget ?? null);

      if (this.overlayRef && !isInsideWrapper && !isInsideActivator) {
        this.overlayRef.close();
        this.overlayRef = null;
        this.removeDocumentClickListener();
      }
    }, 10); // delay helps DOM settle
  }


  @HostListener('mouseleave')
  onMouseLeave() {
    if (this.mode === 'tooltip' && this.overlayRef) {
      this.overlayRef.close();
      this.overlayRef = null;
    }
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (['dropdown', 'modal', 'popover', 'contextmenu'].includes(this.mode)) {
        this.toggleOverlay();
      }
    }
  }

  private readonly onDocumentClick = (event: MouseEvent) => {
    const target = event.target as Node;
    const wrapper = this.overlayRef?.wrapper;

    if (
      this.overlayRef &&
      wrapper &&
      !wrapper.contains(target) &&
      !this.el.nativeElement.contains(target)
    ) {
      this.overlayRef.close();
      this.overlayRef = null;
      this.removeDocumentClickListener();
    }
  };

  private addDocumentClickListener() {
    document.addEventListener('click', this.onDocumentClick, true);
  }

  private removeDocumentClickListener() {
    document.removeEventListener('click', this.onDocumentClick, true);
  }

  private toggleOverlay() {
    if (this.overlayRef) {
      this.overlayRef.close();
      this.overlayRef = null;
      this.removeDocumentClickListener();
      this.removeOverlayFocusOutListener();
    } else {
      this.overlayRef = this.overlayService.open(
        this.content,
        {
          anchor: this.el.nativeElement,
          data: this.data ?? {},
          mode: this.mode,
          event: this.lastEvent,
          autoClose: this.overlayAutoClose,
          escClose: this.overlayEscClose,
          onOpen: (overlayRef: OverlayRef) => {},
          onClose: (overlayRef: OverlayRef) => {
            if (overlayRef.anchor !== document.activeElement) {
              setTimeout(() => {
                overlayRef.anchor?.focus();
              }, 100);
            }
          }
        }
      );

      if (this.overlayAutoClose && this.mode !== 'tooltip' && this.mode !== 'modal') {
        this.addDocumentClickListener();
        this.addOverlayFocusOutListener(); // 👈 Add listener for dropdown, popover, etc.
      }
    }
  }
  private readonly overlayFocusOutHandler = (event: FocusEvent) => {
    const relatedTarget = event.relatedTarget as HTMLElement | null;

    const isInsideWrapper = this.overlayRef?.wrapper?.contains(relatedTarget ?? null);
    const isInsideActivator = this.el.nativeElement.contains(relatedTarget ?? null);

    if (this.overlayRef && !isInsideWrapper && !isInsideActivator) {
      this.overlayRef.close();
      this.overlayRef = null;
      setTimeout(() => {
        relatedTarget?.focus();
      }, 10);
      this.removeDocumentClickListener();
      this.removeOverlayFocusOutListener();
    }
  };

  private addOverlayFocusOutListener() {
    const wrapper = this.overlayRef?.wrapper;
    if (wrapper) {
      wrapper.addEventListener('focusout', this.overlayFocusOutHandler, true);
    }
  }

  private removeOverlayFocusOutListener() {
    const wrapper = this.overlayRef?.wrapper;
    if (wrapper) {
      wrapper.removeEventListener('focusout', this.overlayFocusOutHandler, true);
    }
  }
  

  ngOnDestroy() {
    if (this.overlayRef) {
      this.overlayRef.close();
      this.overlayRef = null;
    }
    this.removeDocumentClickListener();
  }
}
