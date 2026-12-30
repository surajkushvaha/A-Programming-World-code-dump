import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { TauriStoreService } from '../../services/tauri-store';
import { AIService } from '../../services/ai';
import { ToastService } from '../../services/toast';
import { MatIcon } from '@angular/material/icon';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  providers: []
})
export class Settings {
  private readonly store = inject(TauriStoreService);
  private readonly ai = inject(AIService);
  private readonly toast = inject(ToastService);
  selectedColor = signal<string>('rose');
  selectedMode = signal<string>('dark');
  enableAIFeature = signal<boolean>(false);
  openAIKey = signal<string>('');
  errorInKey = signal<string | null>(null);
  themes = [
    { label: 'Rose', value: 'red', color: 'var(--color-rose)' },
    { label: 'Pink', value: 'crystal', color: 'var(--color-crystal)' },
    { label: 'Purple', value: 'purple', color: 'var(--color-purple)' },
    { label: 'Deep Purple', value: 'deep-purple', color: 'var(--color-deep-purple)' },
    { label: 'Indigo', value: 'indigo', color: 'var(--color-indigo)' },
    { label: 'Blue', value: 'sky', color: 'var(--color-sky)' },
    { label: 'Orange', value: 'orange', color: 'var(--color-orange)' },
    { label: 'Green', value: 'forest', color: 'var(--color-forest)' },
    { label: 'Neutral', value: 'none', color: 'var(--color-none)' }
  ];
  ngOnInit(): void {
    this.initialize();
  }

  private initialize(): void {
    this.store.getItem('enableAI').then((value) => {
      this.enableAIFeature.set(value as boolean || false);
    });
    this.store.getItem('openAIKey').then((key) => {
      this.openAIKey.set(key as string || '');
    });
    this.setActiveTheme();
  }

  private setActiveTheme(): void {
    this.store.getItem('mode').then((mode) => {
      this.selectedMode.set(mode as string || 'dark');
      document.documentElement.setAttribute('data-theme', mode as string || 'dark');
    });
    this.store.getItem('color').then((color) => {
      this.selectedColor.set(color as string || 'rose');
      document.documentElement.setAttribute('data-color-theme', color as string || 'rose');
    });
  }

  onModeChange(mode: string): void {
    document.documentElement.setAttribute('data-theme', mode);
    this.store.setItem('mode', mode);
    this.selectedMode.set(mode);
  }

  onColorChange(color: string) {
    document.documentElement.setAttribute('data-color-theme',color);
    this.store.setItem('color', color);
    this.selectedColor.set(color)
  }

  onEnableAIFeatureChange(e: Event): void {
    const enabled = (e.target as HTMLInputElement).checked;
    this.enableAIFeature.set(enabled);
    this.store.setItem('enableAI', enabled);
  }

  async onOpenAIKeyChange(key: string) {
    if (!key) {
      this.toast.show({
        type: 'error',
        text: 'API key cannot be empty',
        duration: 3000
      });
      return;
    }
    try {
      const isValid = await this.ai.validateKey(key);
      if (!isValid) {
        this.toast.show({
          type: 'error',
          text: 'Invalid OpenAI API key',
          duration: 3000
        });
        return;
      }
    } catch (error: any) {
      this.toast.show({
        type: 'error',
        text: `Error validating API key: ${error.message}`,
        duration: 3000
      });
      return;
    }
    this.store.setItem('openAIKey', key).then(() => {
      this.openAIKey.set(key);
      this.errorInKey.set(null);
    }).catch((error) => {
      this.toast.show({
        type: 'error',
        text: `Failed to save API key: ${error.message}`,
        duration: 3000
      });
    });
  }
  setOpenAIKey(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.value.trim()) {
      this.toast.show({
        type: 'error',
        text: 'API key cannot be empty',
        duration: 3000
      });
      return;
    }
    this.openAIKey.set(input.value.trim());
  }
}
