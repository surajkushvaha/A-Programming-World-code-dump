import {
  ApplicationRef,
  EmbeddedViewRef,
  EnvironmentInjector,
  Injectable,
  TemplateRef,
  Type,
  createComponent,
  ViewRef
} from '@angular/core';
import { AccessibilityService } from './accessibility.service';

export interface OverlayRef {
  anchor?: HTMLElement;
  componentRef?: any;
  viewRef?: ViewRef;
  wrapper?: HTMLElement;
}

@Injectable({ providedIn: 'root' })
export class OverlayService {
  private destroyFocusTrap: () => void = () => { };
  constructor(
    private readonly appRef: ApplicationRef,
    private readonly injector: EnvironmentInjector,
    private readonly accessibilityService: AccessibilityService
  ) { }

  open<T>(
    content: Type<T> | TemplateRef<any>,
    options: {
      anchor?: HTMLElement;
      data?: Partial<T>;
      mode?: 'modal' | 'dropdown' | 'tooltip' | 'contextmenu' | 'popover';
      event?: MouseEvent;
      autoClose?: boolean,
      escClose?: boolean;
      onOpen?: (data: OverlayRef) => void;
      onClose?: (data: OverlayRef) => void;
    } = {}
  ): { close: () => void; componentRef?: any; viewRef?: ViewRef; wrapper: HTMLElement } {
    const {
      anchor,
      data,
      mode = 'dropdown',
      event,
      autoClose = true,
      escClose = true,
      onOpen = (data: OverlayRef) => { },
      onClose = (data: OverlayRef) => { }
    } = options;

    if (mode === 'tooltip') {
      this.removeExistingTooltips();
    }
    const wrapper = this.createWrapper(mode);

    let viewRef: EmbeddedViewRef<any> | undefined;
    let componentRef: any = null;

    if (content instanceof TemplateRef) {
      viewRef = content.createEmbeddedView(data || {});
      this.appRef.attachView(viewRef);
      this.appendTemplateContent(wrapper, viewRef, mode);
    } else {
      componentRef = createComponent(content, {
        environmentInjector: this.injector
      });
      if (data) {
        Object.assign(componentRef.instance, data);
      }
      this.appRef.attachView(componentRef.hostView);
      this.appendComponentContent(wrapper, componentRef, mode);
    }

    if (anchor && mode !== 'modal') {
      this.positionWrapper(wrapper, anchor, mode, event);
    } else {
      document.body.appendChild(wrapper);
    }

    const close = this.createCloseFunction({
      mode,
      anchor,
      viewRef,
      componentRef,
      wrapper,
      onClose
    });

    const onWrapperClick = (e: MouseEvent) => {
      if (autoClose && mode === 'modal') {
        const target = e.target as HTMLElement;
        if (!target.closest('.modal-content')) {
          close();
        }
      }
    };

    wrapper.addEventListener('click', onWrapperClick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (escClose && e.key === 'Escape') close();
    };
    wrapper.addEventListener('keydown', onKeyDown);

    if (mode !== 'modal') {
      onOpen({ viewRef, componentRef, wrapper, anchor });
    }
    if (mode !== 'tooltip') {
      setTimeout(() => {
        this.accessibilityService.focusFirstElement(wrapper);
        if (this.destroyFocusTrap) {
          this.destroyFocusTrap(); // Clean old one
        }
        this.destroyFocusTrap = this.accessibilityService.focusTrap(wrapper);
      }, 100);
    }

    return {
      close,
      componentRef,
      viewRef,
      wrapper
    };
  }

  private removeExistingTooltips() {
    document.querySelectorAll('.tooltip-wrapper').forEach((el) => {
      if (el instanceof HTMLElement) {
        el.remove();
      }
    });
  }

  private createWrapper(mode: string): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.classList.add('app-overlay-wrapper', `${mode}-wrapper`);
    if (mode === 'modal') {
      wrapper.setAttribute('role', 'dialog');
      wrapper.setAttribute('aria-modal', 'true');
      wrapper.style.position = 'fixed';
      wrapper.style.top = '0';
      wrapper.style.left = '0';
      wrapper.style.width = '100vw';
      wrapper.style.height = '100vh';
      wrapper.style.backgroundColor = 'rgba(0,0,0,0.4)';
      wrapper.style.display = 'flex';
      wrapper.style.justifyContent = 'center';
      wrapper.style.alignItems = 'center';
      wrapper.style.zIndex = '10000';
    } else {
      wrapper.style.position = 'absolute';
      wrapper.style.zIndex = '1000';
    }
    return wrapper;
  }

  private appendTemplateContent(wrapper: HTMLElement, viewRef: EmbeddedViewRef<any>, mode: string) {
    if (mode === 'modal') {
      const modalContent = document.createElement('div');
      modalContent.classList.add('modal-content');
      modalContent.style.background = 'white';
      modalContent.style.padding = '1rem';
      modalContent.style.borderRadius = '4px';
      modalContent.style.maxHeight = '90vh';
      modalContent.style.overflowY = 'auto';
      modalContent.append(...viewRef.rootNodes);
      wrapper.appendChild(modalContent);
    } else {
      wrapper.append(...viewRef.rootNodes);
    }
  }

  private appendComponentContent(wrapper: HTMLElement, componentRef: any, mode: string) {
    if (mode === 'modal') {
      const modalContent = document.createElement('div');
      modalContent.classList.add('modal-content');
      modalContent.style.background = 'white';
      modalContent.style.padding = '1rem';
      modalContent.style.borderRadius = '4px';
      modalContent.style.maxHeight = '90vh';
      modalContent.style.overflowY = 'auto';
      modalContent.appendChild((componentRef.hostView as EmbeddedViewRef<any>).rootNodes[0]);
      wrapper.appendChild(modalContent);
    } else {
      wrapper.appendChild((componentRef.hostView as EmbeddedViewRef<any>).rootNodes[0]);
    }
  }

  private positionWrapper(wrapper: HTMLElement, anchor: HTMLElement, mode: string, event?: MouseEvent) {
    let localEvent = event;
    if (mode === 'dropdown') {
      localEvent = undefined;
    }
    const rect = anchor.getBoundingClientRect();
    const x = localEvent?.clientX ?? rect.left;
    const y = localEvent?.clientY ?? rect.bottom;

    wrapper.style.top = `${y + window.scrollY}px`;
    wrapper.style.left = `${x + window.scrollX}px`;

    document.body.appendChild(wrapper);

    const { offsetWidth, offsetHeight } = wrapper;
    const maxX = window.innerWidth - offsetWidth - 20;
    const maxY = window.innerHeight - offsetHeight - 20;

    const clampedX = Math.min(wrapper.offsetLeft, maxX);
    const clampedY = Math.min(wrapper.offsetTop, maxY);

    wrapper.style.left = `${clampedX}px`;
    wrapper.style.top = `${clampedY}px`;
  }

  private createCloseFunction(args: {
    mode: string;
    anchor?: HTMLElement;
    viewRef?: EmbeddedViewRef<any>;
    componentRef?: any;
    wrapper: HTMLElement;
    onClose: (data: OverlayRef) => void;
  }): () => void {
    return () => {
      if (args.mode !== 'tooltip' && args.anchor) {
        args.anchor.focus();
      }
      if (args.viewRef) {
        this.appRef.detachView(args.viewRef);
      }
      if (args.componentRef) {
        this.appRef.detachView(args.componentRef.hostView);
        args.componentRef.destroy();
      }
      args.wrapper.remove();
      if (this.destroyFocusTrap) {
        this.destroyFocusTrap();
        this.destroyFocusTrap = () => { };
      }
      args.onClose({
        componentRef: args.componentRef,
        viewRef: args.viewRef,
        wrapper: args.wrapper,
        anchor: args.anchor
      });
    };
  }
}
