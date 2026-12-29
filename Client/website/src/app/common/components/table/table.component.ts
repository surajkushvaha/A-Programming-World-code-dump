import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TableConfig } from '../../interfaces/table.interface';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss'
})
export class TableComponent {
  @Input() config!: TableConfig;
  @Output() actionEvent = new EventEmitter<any>();

  searchQuery: string = '';
  selectedRows: any[] = [];

  ngOnInit() {
    if (this.config.filterData) {
      this.filterData();
    }
  }

  // Handle the row selection toggle
  toggleRowSelection(row: any) {
    console.log(row);
    const index = this.selectedRows.findIndex(r => r === row);
    if (index === -1) {
      this.selectedRows.push(row);
    } else {
      this.selectedRows.splice(index, 1);
    }
    this.onSelect();
  }

  filterData() {
    if (this.config.filterData) {
      this.config.data = this.config.filterData(this.searchQuery);
    } else {
      this.config.data = this.config.data.filter((row: any) =>
        Object.values(row).some((value: any) =>
          value.toString().toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      );
    }
  }

  changePage(direction: 'prev' | 'next') {
    if (this.config.currentPage != null && this.config.pageSize != null && this.config.totalItems != null) {
      if (direction === 'prev' && this.config.currentPage > 1) {
        this.config.currentPage--;
      } else if (direction === 'next' && this.config.currentPage < Math.ceil(this.config.totalItems / this.config.pageSize)) {
        this.config.currentPage++;
      }
    }
  }

  handleAction(action: string, rowData: any) {
    this.actionEvent.emit({ action, rowData });
  }

  onSelect() {
    if (this.config.onSelect) {
      this.config.onSelect(this.selectedRows);
    }
  }

  getValueOfField(field: string, data: any) {
    console.log(data, field);
    return data[field];
  }
}
