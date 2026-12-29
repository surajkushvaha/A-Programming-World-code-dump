import { Component, effect, inject, signal, TemplateRef, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { Table, TableConfig, TableHeaderInstance } from "../../components/tables/table/table";
import { AppCrud } from '../../services/app-crud';
import { AppInstance } from '../../utility/store.interface';
import { MatIcon } from '@angular/material/icon';
import {Dialog, DialogRef, DIALOG_DATA, DialogModule,DialogConfig} from '@angular/cdk/dialog';
import { AppForm } from '../../components/app-form/app-form';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-apps',
  imports: [Table,MatIcon],
  templateUrl: './apps.html',
  styleUrl: './apps.scss'
})
export class Apps {
  public readonly editTemplate = viewChild.required<TemplateRef<any>>('editTemplate');
  public readonly viewTemplate = viewChild.required<TemplateRef<any>>('viewTemplate');
  public readonly selectTemplate = viewChild.required<TemplateRef<any>>('selectTemplate');
  public readonly deleteTemplate = viewChild.required<TemplateRef<any>>('deleteTemplate');

  protected readonly title = signal('sol_builder');
  protected readonly tableConfig = signal<TableConfig>({
    columns: [],
    data: []
  });
  private appService = inject(AppCrud);
  private appsList!: AppInstance[];

  private dialog = inject(Dialog);

  constructor() {
    effect(() => {
      this.appsList = this.appService.appsList();
      if(this.appsList.length) {
        this.initializeTable();
      }
      console.log('Data updated:', this.appService.appsList());
    });
  }

  ngAfterViewInit() {
    this.initializeTable();
  }

  initializeTable() {
    const columns: TableHeaderInstance[] = [
      {
        sortable: true,
        draggableColumn: true,
        type: 'template',
        header: 'Select',
        showableName: false,
        field: 'select',
        tooltip: 'Select All',
        template: this.selectTemplate()
      },
      {
        type: 'string',
        header: 'App Name',
        field: 'appname',
        sortable: true,
        draggableColumn: true,
        tooltip: 'App Name',
        template: null as any
      },
      {
        type: 'string',
        header: 'App Type',
        field: 'type',
        sortable: true,
        draggableColumn: true,
        tooltip: 'App Type',
        template: null as any
      },
      {
        type: 'template',
        header: 'View',
        field: 'view',
        sortable: true,
        draggableColumn: true,
        showableName: true,
        tooltip: 'View',
        template: this.viewTemplate()
      },
      {
        type: 'template',
        header: 'Edit',
        field: 'edit',
        sortable: true,
        draggableColumn: true,
        showableName: true,
        tooltip: 'Edit',
        template: this.editTemplate()
      },
      {
        type: 'template',
        header: 'Delete',
        field: 'delete',
        sortable: true,
        draggableColumn: true,
        showableName: true,
        tooltip: 'Delete',
        template: this.deleteTemplate()
      }
    ]
    this.tableConfig.set({
      columns: columns,
      data: (this.appsList && this.appsList.length) ? this.appsList : []
    });
    console.log(this.tableConfig(), 'Table initialized with columns:', columns);
  }
  actionEdit(row: any) {
    console.log(row)
  }
  actionDelete(row: any) {
    console.log(row)
  }
  actionView(row: any) {
    console.log(row)
  }
  actionCheckbox(row: any) {
    console.log(row)
  }

  actionCreate() {
    console.log('Create action triggered');
    const config: DialogConfig<unknown, DialogRef<unknown, AppForm>> = {
      data: {
        action: 'create',
        appInstance: null
      },
      width: '100%',
      height: '100%',
      panelClass: 'app-form-dialog',
    };
    this.dialog.open(AppForm, config);
  }
}
