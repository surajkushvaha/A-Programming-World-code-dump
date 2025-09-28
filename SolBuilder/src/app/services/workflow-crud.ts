import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { WorkFlow } from '../utility/store.interface';
import { TauriStoreService } from './tauri-store';
import { ToastService } from './toast';

@Injectable({
  providedIn: 'root'
})
export class WorkflowCrud {
  private workflows: WritableSignal<WorkFlow[]> = signal([]);
  private tauriStoreService = inject(TauriStoreService);
  private toastService = inject(ToastService);

  async getWorkflows() {
    try {
      this.workflows.set(await this.tauriStoreService.getWorkflows());
      this.toastService.show({
        type: 'success',
        text: 'Workflows fetched successfully',
        duration: 3000
      });
    } catch (error: any) {
      this.toastService.show({
        type: 'error',
        text: `Error fetching workflows: ${error.message}`,
        duration: 3000
      })
    }
  }

  async addWorkflow(workflow: WorkFlow) {
    try {
      if (!workflow.name || !workflow.description) {
        this.toastService.show({
          type: 'error',
          text: 'Workflow name and description are required',
          duration: 3000
        });
        return;
      }
      if (this.workflows().some(w => w.name === workflow.name)) {
        this.toastService.show({
          type: 'error',
          text: 'Workflow with this name already exists',
          duration: 3000
        });
        return;
      }
      workflow.id = crypto.randomUUID(); // Generate a unique ID
      this.tauriStoreService.addWorkflow(workflow);
      this.getWorkflows(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'Workflow added successfully',
        duration: 3000
      });
    } catch (error: any) {
      this.toastService.show({
        type: 'error',
        text: `Error adding workflow`,
        duration: 3000
      });
    }
  }

  updateWorkflow(updatedWorkflow: WorkFlow): void {
    const index = this.workflows().findIndex(w => w.id === updatedWorkflow.id);
    if (index !== -1) {
      this.workflows()[index] = updatedWorkflow;
      this.tauriStoreService.updateWorkflow(updatedWorkflow);
      this.getWorkflows(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'Workflow updated successfully',
        duration: 3000
      });
    } else {
      this.toastService.show({
        type: 'error',
        text: 'Workflow not found',
        duration: 3000
      });
    }
  }

  deleteWorkflow(workflowId: string): void {
    const index = this.workflows().findIndex(w => w.id === workflowId);
    if (index !== -1) {
      this.workflows().splice(index, 1);
      this.tauriStoreService.deleteWorkflow(workflowId);
      this.getWorkflows(); // Refresh the list
      this.toastService.show({
        type: 'success',
        text: 'Workflow deleted successfully',
        duration: 3000
      });
    } else {
      this.toastService.show({
        type: 'error',
        text: 'Workflow not found',
        duration: 3000
      });
    }
  }

  get workflowsList(): WritableSignal<WorkFlow[]> {
    return this.workflows;
  }

}
