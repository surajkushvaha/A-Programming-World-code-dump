import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { AppInstance } from '../utility/store.interface';
import { TauriStoreService } from './tauri-store';
import { ToastService } from './toast';

@Injectable({
  providedIn: 'root'
})
export class AppCrud {
  private apps: WritableSignal<AppInstance[]> = signal([]);
  private tauriStoreService = inject(TauriStoreService);
  private toastService = inject(ToastService);

  async getApps() {
    try {
      this.apps.set(await this.tauriStoreService.getAppInstances());
      this.toastService.show({
        type: 'success',
        text: 'Apps fetched successfully',
        duration: 1000 * 60
      });
    } catch (error: any) {
      this.toastService.show({
        type: 'error',
        text: `Error fetching Apps: ${error.message}`,
        duration: 3000
      })
    }
  }

  async addApp(app: AppInstance) {
    try {
      if (!app.appname) {
        this.toastService.show({
          type: 'error',
          text: 'App name are required',
          duration: 3000
        });
        return;
      }
      if (this.apps().some(w => w.appname === app.appname)) {
        this.toastService.show({
          type: 'error',
          text: 'App with this name already exists',
          duration: 3000
        });
        return;
      }
      app.id = crypto.randomUUID(); // Generate a unique ID
      this.tauriStoreService.addAppInstance(app);
      this.getApps(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'App added successfully',
        duration: 3000
      });
    } catch (error: any) {
      this.toastService.show({
        type: 'error',
        text: `Error adding App`,
        duration: 3000
      });
    }
  }

  updateApp(updatedApp: AppInstance): void {
    const index = this.apps().findIndex(w => w.id === updatedApp.id);
    if (index !== -1) {
      this.apps()[index] = updatedApp;
      this.tauriStoreService.updateAppInstance(updatedApp);
      this.getApps(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'App updated successfully',
        duration: 3000
      });
    } else {
      this.toastService.show({
        type: 'error',
        text: 'App not found',
        duration: 3000
      });
    }
  }

  deleteApp(appId: string): void {
    const index = this.apps().findIndex(w => w.id === appId);
    if (index !== -1) {
      this.apps().splice(index, 1);
      this.tauriStoreService.deleteAppInstance(appId);
      this.getApps(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'App deleted successfully',
        duration: 3000
      });
    } else {
      this.toastService.show({
        type: 'error',
        text: 'App not found',
        duration: 3000
      });
    }
  }

  get appsList(): WritableSignal<AppInstance[]> {
    return this.apps;
  }

}
