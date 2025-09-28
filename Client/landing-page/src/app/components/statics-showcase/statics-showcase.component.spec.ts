import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaticsShowcaseComponent } from './statics-showcase.component';

describe('StaticsShowcaseComponent', () => {
  let component: StaticsShowcaseComponent;
  let fixture: ComponentFixture<StaticsShowcaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaticsShowcaseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaticsShowcaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
