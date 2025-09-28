import { TestBed } from '@angular/core/testing';

import { PopupOverlayOpenerService } from './overlay.service';

describe('PopupOverlayOpenerService', () => {
  let service: PopupOverlayOpenerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopupOverlayOpenerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
