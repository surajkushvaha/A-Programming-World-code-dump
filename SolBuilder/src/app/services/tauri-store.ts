import { Injectable } from '@angular/core';
import { load, Store } from '@tauri-apps/plugin-store';
import { AppInstance, WorkFlow } from '../utility/store.interface';
import { environment } from '../../environments/environment';

interface StoreError {
  code: string;
  message: string;
  details?: unknown;
}

@Injectable({
  providedIn: 'root'
})
export class TauriStoreService {
  private store: Store | null = null;
  private readonly storeFile = 'store.json';
  private isInitialized = false;

  /**
   * Initialize the store
   */
  public async initStore(): Promise<Store> {
    if (!this.store) {
      try {
        this.store = await load(this.storeFile, { autoSave: true });
        this.isInitialized = true;

        if (environment.enableDebug) {
          console.log('Tauri store initialized successfully',this.store);
        }
      } catch (error) {
        this.handleError('Failed to initialize store', error);
        throw new Error('Store initialization failed');
      }
    }
    return this.store;
  }

  /**
   * Generic CRUD operations
   */
  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      const store = await this.initStore();
      await store.set(key, value);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log(`Item set successfully: ${key}`);
      }
    } catch (error) {
      this.handleError(`Failed to set item: ${key}`, error);
      throw error;
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const store = await this.initStore();
      const value = await store.get<T>(key);

      if (environment.enableDebug) {
        console.log(`Item retrieved: ${key}`, value);
      }

      return value ?? null;
    } catch (error) {
      this.handleError(`Failed to get item: ${key}`, error);
      return null;
    }
  }

  async updateItem<T>(key: string, updater: (oldValue: T | null) => T): Promise<void> {
    try {
      const store = await this.initStore();
      const oldValue = (await store.get<T>(key)) ?? null;
      const newValue = updater(oldValue);
      await store.set(key, newValue);
      this.save(); // Ensure changes are saved immediately

      if (environment.enableDebug) {
        console.log(`Item updated: ${key}`, { oldValue, newValue });
      }
    } catch (error) {
      this.handleError(`Failed to update item: ${key}`, error);
      throw error;
    }
  }

  async deleteItem(key: string): Promise<void> {
    try {
      const store = await this.initStore();
      await store.delete(key);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log(`Item deleted: ${key}`);
      }
    } catch (error) {
      this.handleError(`Failed to delete item: ${key}`, error);
      throw error;
    }
  }

  async getAll(): Promise<[string, unknown][]> {
    try {
      const store = await this.initStore();
      const entries = await store.entries();

      if (environment.enableDebug) {
        console.log('All store entries retrieved', entries);
      }

      return entries;
    } catch (error) {
      this.handleError('Failed to get all items', error);
      return [];
    }
  }

  async clearAll(): Promise<void> {
    try {
      const store = await this.initStore();
      await store.clear();
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log('Store cleared successfully');
      }
    } catch (error) {
      this.handleError('Failed to clear store', error);
      throw error;
    }
  }

  async save(): Promise<void> {
    try {
      const store = await this.initStore();
      await store.save();

      if (environment.enableDebug) {
        console.log('Store saved successfully');
      }
    } catch (error) {
      this.handleError('Failed to save store', error);
      throw error;
    }
  }
  private readonly workflowKey = 'workflows';
  private readonly appInstanceKey = 'apps';
  async addWorkflow(workflow: WorkFlow): Promise<void> {
    try {
      const store = await this.initStore();
      const workflows: WorkFlow[] = (await store.get<WorkFlow[]>(this.workflowKey)) || [];
      if (workflows.some(w => w.name === workflow.name)) {
        throw new Error(`Workflow with Name ${workflow.name} already exists`);
      }
      workflows.push(workflow);
      await store.set(this.workflowKey, workflows);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log('Workflow added successfully', workflow);
      }
    } catch (error) {
      this.handleError('Failed to add workflow', error);
      throw error;
    }
  }

  async getWorkflows(): Promise<WorkFlow[]> {
    try {
      const store = await this.initStore();
      const workflows: WorkFlow[] = (await store.get<WorkFlow[]>(this.workflowKey)) || [];

      if (environment.enableDebug) {
        console.log('Retrieved workflows', workflows);
      }

      return workflows;
    } catch (error) {
      this.handleError('Failed to get workflows', error);
      return [];
    }
  }

  async getWorkflowById(id: string): Promise<WorkFlow | null> {
    try {
      const store = await this.initStore();
      const workflows: WorkFlow[] = (await store.get<WorkFlow[]>(this.workflowKey)) || [];
      const workflow = workflows.find(w => w.id === id) || null;

      if (environment.enableDebug) {
        console.log(`Retrieved workflow by ID ${id}`, workflow);
      }

      return workflow;
    }
    catch (error) {
      this.handleError(`Failed to get workflow by ID ${id}`, error);
      return null;
    }
  }

  async deleteWorkflow(id: string): Promise<void> {
    try {
      const store = await this.initStore();
      const workflows: WorkFlow[] = (await store.get<WorkFlow[]>(this.workflowKey)) || [];
      const index = workflows.findIndex(w => w.id === id);
      if (index === -1) {
        throw new Error(`Workflow with ID ${id} not found`);
      }
      workflows.splice(index, 1);
      await store.set(this.workflowKey, workflows);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log(`Workflow with ID ${id} deleted successfully`);
      }
    } catch (error) {
      this.handleError(`Failed to delete workflow with ID ${id}`, error);
      throw error;
    }
  }

  async updateWorkflow(workflow: WorkFlow): Promise<void> {
    try {
      const store = await this.initStore();
      const workflows: WorkFlow[] = (await store.get<WorkFlow[]>(this.workflowKey)) || [];
      const index = workflows.findIndex(w => w.id === workflow.id);
      if (index === -1) {
        throw new Error(`Workflow with ID ${workflow.id} not found`);
      }
      workflows[index] = workflow;
      await store.set(this.workflowKey, workflows);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log('Workflow updated successfully', workflow);
      }
    } catch (error) {
      this.handleError('Failed to update workflow', error);
      throw error;
    }
  }

  async addAppInstance(app: AppInstance): Promise<void> {
    try {
      const store = await this.initStore();
      const apps: AppInstance[] = (await store.get<AppInstance[]>(this.appInstanceKey)) || [];
      if (apps.some(a => a.id === app.id || a.appname === app.appname)) {
        throw new Error(`App with ID ${app.id} or name ${app.appname} already exists`);
      }
      apps.push(app);
      await store.set(this.appInstanceKey, apps);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log('App instance added successfully', app);
      }
    } catch (error) {
      this.handleError('Failed to add app instance', error);
      throw error;
    }
  }

  async getAppInstances(): Promise<AppInstance[]> {
    try {
      const store = await this.initStore();
      const apps: AppInstance[] = (await store.get<AppInstance[]>(this.appInstanceKey)) || [];

      if (environment.enableDebug) {
        console.log('Retrieved app instances', apps);
      }

      return apps;
    } catch (error) {
      this.handleError('Failed to get app instances', error);
      return [];
    }
  }

  async updateAppInstance(app: AppInstance): Promise<void> {
    try {
      const store = await this.initStore();
      const apps: AppInstance[] = (await store.get<AppInstance[]>(this.appInstanceKey)) || [];
      const index = apps.findIndex(a => a.id === app.id);
      if (index === -1) {
        throw new Error(`App with ID ${app.id} not found`);
      }
      apps[index] = app;
      await store.set(this.appInstanceKey, apps);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log('App instance updated successfully', app);
      }
    } catch (error) {
      this.handleError('Failed to update app instance', error);
      throw error;
    }
  }

  async deleteAppInstance(id: string): Promise<void> {
    try {
      const store = await this.initStore();
      const apps: AppInstance[] = (await store.get<AppInstance[]>(this.appInstanceKey)) || [];
      const index = apps.findIndex(a => a.id === id);
      if (index === -1) {
        throw new Error(`App with ID ${id} not found`);
      }
      apps.splice(index, 1);
      await store.set(this.appInstanceKey, apps);
      this.save(); // Ensure changes are saved immediately
      if (environment.enableDebug) {
        console.log(`App instance with ID ${id} deleted successfully`);
      }
    } catch (error) {
      this.handleError(`Failed to delete app instance with ID ${id}`, error);
      throw error;
    }
  }

  async getAppInstanceById(id: string): Promise<AppInstance | null> {
    try {
      const store = await this.initStore();
      const apps: AppInstance[] = (await store.get<AppInstance[]>(this.appInstanceKey)) || [];
      const app = apps.find(a => a.id === id) || null;

      if (environment.enableDebug) {
        console.log(`Retrieved app instance by ID ${id}`, app);
      }

      return app;
    }
    catch (error) {
      this.handleError(`Failed to get app instance by ID ${id}`, error);
      return null;
    }
  }

  /**
   * Utility methods
   */
  getStatus(): { isInitialized: boolean; storeFile: string } {
    return {
      isInitialized: this.isInitialized,
      storeFile: this.storeFile
    };
  }

  /**
   * Reset service state
   */
  reset(): void {
    this.store = null;
    this.isInitialized = false;
  }

  /**
   * Handle errors consistently
   */
  private handleError(message: string, error: unknown): void {
    const storeError: StoreError = {
      code: 'TAURI_STORE_ERROR',
      message,
      details: error
    };

    if (environment.enableDebug) {
      console.error('Tauri Store Error:', storeError);
    }

    // In production, you might want to send this to a logging service
    if (environment.enableAnalytics) {
      // Send error to analytics service
    }
  }
}
