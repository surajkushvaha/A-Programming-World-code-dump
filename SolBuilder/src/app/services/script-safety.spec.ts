import { TestBed } from '@angular/core/testing';

import { ScriptSafety } from './script-safety';

describe('ScriptSafety', () => {
  let service: ScriptSafety;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScriptSafety);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
