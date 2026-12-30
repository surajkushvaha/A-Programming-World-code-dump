import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TableConfig } from './common/interfaces/table.interface';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'website';
  tableConfig: TableConfig;

  constructor() {
    this.tableConfig = {
      columns: [
        { header: 'ID', field: 'id', type: 'string' },
        { header: 'Name', field: 'name', type: 'string' },
        { header: 'Age', field: 'age', type: 'number' },
        { header: 'Status', field: 'status', type: 'label' },
      ],
      data: [
        {
          id: '1',
          name: 'John Doe',
          age: 25,
          status: 0,

        }, {
          id: '2',
          name: 'Jane Doe',
          age: 30,
          status: 1,
        },
        {
          id: '3',
          name: 'John Doe',
          age: 25,
          status: 2,
        }
      ],
      pageSize: 5,
      currentPage: 1,
      totalItems: 10,
      selectable: true,
      actions: [
        { action: 'edit', fieldName: 'edit', funName: this.handleTableAction },
        { action: 'delete', fieldName: 'delete', funName: this.handleTableAction },
      ],
      paginationEnabled: true,
      onSelect: (selectedRows: any) => console.log('Selected rows:', selectedRows),
    };
  }

  handleTableAction(event: any) {
    console.log('Action event:', event);
  }
}
