import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DynamicFormComponent } from "../components/dynamic-form/dynamic-form.component";
import { FormFieldConfig } from '../components/dynamic-form/dynamic-form.interface';
import { APP_CONSTANTS } from '../../app.constants';
import { SafeHtmlPipe } from '../pipes/safe-html.pipe';
const formConfig: FormFieldConfig[] = [
  {
    type: 'text',           // Text input
    name: 'firstName',
    label: 'First Name',
    placeholder: 'Enter your first name',
    validations: {
      required: true,
      minLength: 2,
      maxLength: 50
    }
  },
  {
    type: 'text',           // Text input
    name: 'lastName',
    label: 'Last Name',
    placeholder: 'Enter your last name',
    validations: {
      required: false,
      minLength: 2,
      maxLength: 50
    }
  },
  {
    type: 'email',          // Email input
    name: 'email',
    label: 'Email Address',
    placeholder: 'Enter your email address',
    validations: {
      required: true,
      pattern: '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' // email regex
    }
  },
  {
    type: 'tel',       // Password input
    name: 'contactNo',
    label: 'Contact No',
    placeholder: 'Enter Your Contact No',
    validations: {
      required: true,
      minLength: 10,
      pattern: '^[0-9]{10}$'
    }
  },
  {
    type: 'checkbox',       // Single checkbox
    name: 'agreeTerms',
    label: 'I agree to the terms and conditions',
    validations: {
      required: true
    }
  },
  {
    type: 'radio',          // Radio button
    name: 'preference',
    label: 'Ecommerce Prefrence',
    options: [
      { label: 'Yes', value: 'Yes' },
      { label: 'No', value: 'No' },
    ],
    validations: {
      required: true
    }
  },
  {
    type: 'textarea',       // Textarea input
    name: 'address',
    label: 'Address',
    placeholder: 'Enter your address',
    validations: {
      required: true
    }
  },
  {
    type: 'select',         // Dropdown select
    name: 'country',
    label: 'Country',
    options: [
      { label: 'USA', value: 'usa' },
      { label: 'Canada', value: 'canada' },
      { label: 'UK', value: 'uk' }
    ]
  }
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-book-a-demo',
  standalone: true,
  imports: [DynamicFormComponent,SafeHtmlPipe],
  templateUrl: './book-a-demo.component.html',
  styleUrl: './book-a-demo.component.scss'
})
export class BookADemoComponent {
  bookADemoData = APP_CONSTANTS.PAGES.BOOKADEMO;
  constructor() {
  }

}
