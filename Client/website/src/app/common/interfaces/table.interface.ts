// table-config.interface.ts
export interface TableColumn {
    header: string;         // Column header text
    field: string;          // Field name from data object for this column
    hide?: boolean;       // Whether this column has actions like edit, delete
    width?: string;         // Optional width for the column
    type: 'date' | 'img' | 'string' | 'number' | 'link' | 'checkbox' | 'label';          // Type of the column (e.g., 'date', 'string', etc.)
}

export interface TableConfig {
    columns: TableColumn[];                // Array of columns to display
    class?: string;                         // CSS class to apply to the table
    data: any[];                           // The dynamic data to be displayed
    pageSize?: number;                     // Number of rows per page
    currentPage?: number;                  // Current page for pagination
    totalItems?: number;                   // Total items count for pagination
    selectable?: boolean;                  // Enable row selection
    actions?: Action[];                    // List of actions like 'edit', 'delete'
    onSelect?: (selectedRows: any[]) => void;           // Callback when rows are selected
    filterData?: (query: string) => any[];            // Custom filter function (if needed)
    paginationEnabled?: boolean;            // Whether pagination is enabled
}

interface Action {
    action: string;
    funName: Function;
    fieldName: string;
}