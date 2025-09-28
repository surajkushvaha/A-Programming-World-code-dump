import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarRecordingsComponent } from './sidebar-recordings.component';

describe('SidebarRecordingsComponent', () => {
  let component: SidebarRecordingsComponent;
  let fixture: ComponentFixture<SidebarRecordingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarRecordingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SidebarRecordingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
