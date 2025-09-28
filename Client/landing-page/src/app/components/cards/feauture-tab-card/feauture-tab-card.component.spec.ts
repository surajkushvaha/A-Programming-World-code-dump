import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeautureTabCardComponent } from './feauture-tab-card.component';

describe('FeautureTabCardComponent', () => {
  let component: FeautureTabCardComponent;
  let fixture: ComponentFixture<FeautureTabCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeautureTabCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeautureTabCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
