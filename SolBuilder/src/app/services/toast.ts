import { Injectable, Injector, Inject } from '@angular/core';
import { Overlay } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';

import { ToastData, ToastConfig, defaultToastConfig, TOAST_CONFIG_TOKEN } from '../components/toast/toast.config';
import { ToastRef } from '../components/toast/toast.ref';
import { Toast } from '../components/toast/toast';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private lastToast!: ToastRef;
  constructor(
    private overlay: Overlay,
    private parentInjector: Injector,
    @Inject(TOAST_CONFIG_TOKEN) private toastConfig: ToastConfig
  ) { }

  show(data: ToastData) {
    const positionStrategy = this.getPositionStrategy();
    const overlayRef = this.overlay.create({ positionStrategy });

    const toastRef = new ToastRef(overlayRef);
    this.lastToast = toastRef;

    const injector = this.getInjector(data, toastRef, this.parentInjector);
    const toastPortal = new ComponentPortal(Toast, null, injector);

    overlayRef.attach(toastPortal);

    return toastRef;
  }

  getPositionStrategy() {
    return this.overlay.position()
      .global()
      .top(this.getPosition())
      .right(this.toastConfig?.position?.right + 'px');
  }

  getPosition() {
    const lastToastIsVisible = this.lastToast && this.lastToast.isVisible();
    const position = lastToastIsVisible
      ? this.lastToast.getPosition().bottom
      : this.toastConfig?.position?.top;

    return position + 'px';
  }
  getInjector(data: ToastData, toastRef: ToastRef, parentInjector: Injector): Injector {
    return Injector.create({
      providers: [
        { provide: ToastData, useValue: data },
        { provide: ToastRef, useValue: toastRef }
      ],
      parent: parentInjector
    });
  }
}
