import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Main } from './layout/main/main';
import { environment } from '../environments/environment';
import { TauriStoreService } from './services/tauri-store';
import { Toast } from "./components/toast/toast";
import { WorkflowCrud } from './services/workflow-crud';
import { AppCrud } from './services/app-crud';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, Main],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private readonly store = inject(TauriStoreService);
  private readonly workflowCrud = inject(WorkflowCrud);
  private readonly appCrud = inject(AppCrud);
  private readonly defaultValues = {
    mode: 'dark',
    color: 'rose',
    enableAI: false,
    openAIKey: ''
  }
  ngOnInit(): void {
    this.initializeApp();
  }

  private initializeApp(): void {
    this.initializeStore();
    this.initializeAppWorkflow();
    // Log app initialization for debugging
    if (environment.enableDebug) {
      console.log('SolBuilder initialized', {
        version: environment.version,
        buildDate: environment.buildDate,
        production: environment.production
      });
    }
  }

  private async initializeAppWorkflow(): Promise<void> {
    await this.workflowCrud.getWorkflows();
    await this.appCrud.getApps();
  }

  private async initializeStore(): Promise<void> {
    const config = await this.store.getAll();
    console.log('Loaded configuration:', config);
    if(!config || config.length === 0) {
      this.store.setItem('mode', 'dark');
      this.store.setItem('color', 'rose');
      this.store.setItem('enableAI', false);
      this.store.setItem('openAIKey', '');
    } else {
      // Set the initial theme based on stored config
      const mode = await this.store.getItem('mode') || 'dark';
      const color = await this.store.getItem('color') || 'rose';
      console.log('Setting initial theme:', mode, color );
      document.documentElement.setAttribute('data-theme',mode as string);
      document.documentElement.setAttribute('data-color-theme', color as string);
    }
  }
}
