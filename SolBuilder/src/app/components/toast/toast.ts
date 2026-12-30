import { ChangeDetectorRef, Component, inject, Inject, signal, WritableSignal, ChangeDetectionStrategy } from '@angular/core';
import { ToastRef } from './toast.ref';
import { defaultToastConfig, TOAST_CONFIG_TOKEN, ToastConfig, ToastData } from './toast.config';
import { ToastAnimationState } from './toast.animation';
export type ToastType = 'warning' | 'info' | 'success' | 'error';
import { MatIcon } from '@angular/material/icon';
import { animate, AnimationEvent, state, style, transition, trigger } from '@angular/animations';
import { NgClass } from '@angular/common';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-toast',
  imports: [MatIcon, NgClass],
  templateUrl: './toast.html',
  styleUrl: './toast.scss',
   animations: [
    trigger('fadeAnimation', [
      state('default', style({ opacity: 1 })),
      state('closing', style({ opacity: 0 })),
      transition('default => closing', animate('{{ fadeOut }}ms')),
      transition('closing => default', animate('{{ fadeIn }}ms'))
    ])
  ]
})
export class Toast {
  animationState:WritableSignal<ToastAnimationState> = signal('default');
  iconType: string;
  timeout!: number; // default to 3000ms if not provided
  private intervalId!: NodeJS.Timeout;
  toastConfiguration!: ToastConfig;
  constructor(
    readonly data: ToastData,
    readonly ref: ToastRef,
    private cdRef: ChangeDetectorRef,
    @Inject(TOAST_CONFIG_TOKEN) private toastConfig: ToastConfig = {
      position: { top: 20, right: 20 },
      animation: { fadeOut: 2500, fadeIn: 300 },
    }
  ) {
    this.toastConfiguration = { ...this.toastConfig };
    this.timeout = data.duration || 3000; // default to 3000ms if not provided
    this.iconType = data.type === 'success'? 'done' : data.type;
  }

  ngOnInit() {
  }


  ngAfterViewInit() {
    this.intervalId = setTimeout(() => this.animationState.set('closing'), this.timeout);
    // this.animationState = 'closing';
    this.cdRef.detectChanges();
  }

  ngOnDestroy() {
    clearTimeout(this.intervalId);
  }

  close() {
    this.ref.close();
  }

  onFadeFinished(event: AnimationEvent) {
    const toState = (event as any).toState;
    const isFadeOut = (toState as ToastAnimationState) === 'closing';
    const itFinished = this.animationState() === 'closing';

    if (isFadeOut && itFinished) {
      this.close();
    }
  }
}
