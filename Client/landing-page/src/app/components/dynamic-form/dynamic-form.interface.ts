export interface FormFieldConfig {
    type: 'text' | 'email' | 'password' | 'number' | 'file'| 'tel' | 'checkbox' | 'radio' | 'select' | 'range' | 'color' | 'textarea' | 'date' | 'datetime-local' | 'time' | 'checkbox-group'; // All supported types
    name: string; // Unique identifier for the field
    label?: string; // Field label
    value?: any; // Default value
    options?: { label: string; value: any }[]; // Options for select, radio, or checkbox
    placeholder?: string; // Placeholder text for input fields
    validations?: ValidationRules; // Validation rules
    multiple?: boolean; // If true, allow multiple selections (for file, checkbox, select)
}
export interface ValidationRules {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: string;
}

