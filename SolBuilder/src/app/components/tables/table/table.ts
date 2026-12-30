import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDragPreview, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, InputSignal, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
export type ColumnType = 'template' | 'string';

export interface TableHeaderInstance {
  sortable: boolean;
  draggableColumn: boolean;
  type: ColumnType;
  header: string; // keep lightweight
  field: string;
  template: TemplateRef<any>;
  tooltip: string;
  showableName?: boolean; // for display purposes
  onClick?: (row: TableBodyInstance, header: TableHeaderInstance) => void;
  onSelect?: (rows: TableBodyInstance[]) => void;
}

export type TableBodyInstance = Record<string, any>;

export interface TableConfig {
  columns: TableHeaderInstance[];
  data: TableBodyInstance[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-table',
  imports: [CdkDrag, CdkDropList, NgTemplateOutlet],
  templateUrl: './table.html',
  styleUrl: './table.scss'
})
export class Table {
  tableConfig: InputSignal<TableConfig> = input.required<TableConfig>();
  private rowUidMap = new WeakMap<object, string>();
  private colUidMap = new WeakMap<object, string>();

  private getUid(map: WeakMap<object, string>, obj: object) {
    if (!map.has(obj)) {
      map.set(obj, crypto.randomUUID())
    }
    return map.get(obj)!;
  }

  public readonly getRowUid = (row: object) => this.getUid(this.rowUidMap, row);
  public readonly getColUid = (col: object) => this.getUid(this.colUidMap, col);

  dropRow(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.tableConfig().data, event.previousIndex, event.currentIndex)
  }

  dropColumn(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.tableConfig().columns, event.previousIndex, event.currentIndex)
  }

}
