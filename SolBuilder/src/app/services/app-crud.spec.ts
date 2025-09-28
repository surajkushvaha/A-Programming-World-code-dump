import { TestBed } from '@angular/core/testing';

import { AppCrud } from './app-crud';

describe('AppCrud', () => {
  let service: AppCrud;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AppCrud);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
