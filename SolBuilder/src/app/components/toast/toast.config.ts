import { InjectionToken, TemplateRef } from '@angular/core';

export class ToastData {
  type: ToastType = 'info'; // default type
  text?: string;
  template?: TemplateRef<any>;
  templateContext?: {};
  duration?: number; // in milliseconds, default is 3000
}

export type ToastType = 'warning' | 'info' | 'success' | 'error';

export interface ToastConfig {
    position?: {
        top: number;
        right: number;
    };
    animation?: {
        fadeOut: number;
        fadeIn: number;
    };
}

export const defaultToastConfig: ToastConfig = {
    position: {
        top: 20,
        right: 20,
    },
    animation: {
        fadeOut: 2500,
        fadeIn: 300,
    },
};

export const TOAST_CONFIG_TOKEN = new InjectionToken<ToastConfig>('ToastConfig');
