import { Component, inject, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldConfig, ValidationRules } from './dynamic-form.interface';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  standalone: true
})
export class DynamicFormComponent implements OnInit {
  @Input() formConfig: FormFieldConfig[] = []; // Input to accept dynamic configuration
  dynamicForm!: FormGroup;
  btnDisabled: boolean = false;
  private readonly toastr = inject(ToastrService);

  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit() {
    this.buildForm();
  }

  // Build the form dynamically
  buildForm() {
    const formGroup: any = {};

    this.formConfig.forEach((field) => {
      if (field.type === 'checkbox-group') {
        formGroup[field.name] = this.fb.array(
          field.options ? field.options.map(() => false) : [],
          this.mapValidators(field.validations || {})
        );
      } else if (field.type === 'checkbox') {
        formGroup[field.name] = [field.value || false, this.mapValidators(field.validations || {})];
      } else if (field.type == 'select') {
        formGroup[field.name] = [field.value || -1, this.mapValidators(field.validations || {})];
      } else {
        formGroup[field.name] = [field.value || '', this.mapValidators(field.validations || {})];
      }
    });

    this.dynamicForm = this.fb.group(formGroup);
  }

  // Map JSON validation rules to Angular validators
  private mapValidators(validations: ValidationRules) {
    const validatorArray = [];
    if (validations['required']) validatorArray.push(Validators.required);
    if (validations['minLength']) validatorArray.push(Validators.minLength(validations['minLength']));
    if (validations['maxLength']) validatorArray.push(Validators.maxLength(validations['maxLength']));
    if (validations['min']) validatorArray.push(Validators.min(validations['min']));
    if (validations['max']) validatorArray.push(Validators.max(validations['max']));
    if (validations['pattern']) validatorArray.push(Validators.pattern(validations['pattern']));
    return validatorArray;
  }

  // Get FormArray for checkboxes
  getCheckboxControls(fieldName: string): FormArray {
    return this.dynamicForm.get(fieldName) as FormArray;
  }

  // Handle checkbox changes for FormArray
  onCheckboxChange(event: Event, fieldName: string, optionValue: any) {
    const checkbox = event.target as HTMLInputElement;
    const controls = this.getCheckboxControls(fieldName);
    const index = controls.controls.findIndex(control => control.value === optionValue);

    if (checkbox.checked) {
      controls.at(index).setValue(true);
    } else {
      controls.at(index).setValue(false);
    }
  }

  onSubmit() {
    if (this.dynamicForm.valid) {
      this.btnDisabled = true
      let formData = new FormData();
      for (var key in this.dynamicForm.value) {
        console.log(key, this.dynamicForm.value[key]);
        formData.append(key, this.dynamicForm.value[key]);
      }
      console.log('Form data:', formData);
      console.log('Form submitted with data:', this.dynamicForm.value);
      this.http.post('https://script.google.com/macros/s/AKfycbx8XMTlZnf6oou2IznzLYQRz7FTwxlOoLYhkgzzoEnO4UkBwJvWKsN6KIN-dRnB3k3D0g/exec', formData)
        .subscribe((response: any) => {
          this.toastr.success('Form submitted successfully!', 'Success');
          console.log('Response:', response);
          this.dynamicForm.reset();
          this.buildForm()
          this.btnDisabled = false
        })
    } else {
      this.toastr.error('Form is invalid!', 'Error');
      console.log('Form is invalid');
      this.btnDisabled = false
    }
  }
}
