import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecordingScreenComponent } from './recording-screen.component';

describe('RecordingScreenComponent', () => {
  let component: RecordingScreenComponent;
  let fixture: ComponentFixture<RecordingScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecordingScreenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecordingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
