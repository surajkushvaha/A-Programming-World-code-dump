import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarThemesComponent } from './sidebar-themes.component';

describe('SidebarThemesComponent', () => {
  let component: SidebarThemesComponent;
  let fixture: ComponentFixture<SidebarThemesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarThemesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SidebarThemesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
