import { TestBed } from '@angular/core/testing';

import { WorkflowCrud } from './workflow-crud';

describe('WorkflowCrud', () => {
  let service: WorkflowCrud;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkflowCrud);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
