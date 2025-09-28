import { TestBed } from '@angular/core/testing';

import { TauriStore } from './tauri-store';

describe('TauriStore', () => {
  let service: TauriStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TauriStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
