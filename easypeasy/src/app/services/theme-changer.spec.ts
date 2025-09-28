import { TestBed } from '@angular/core/testing';

import { ThemeChanger } from './theme-changer';

describe('ThemeChanger', () => {
  let service: ThemeChanger;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeChanger);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
