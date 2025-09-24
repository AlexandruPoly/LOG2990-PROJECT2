import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlBarComponent } from '@app/map-page/control-bar/control-bar';

describe('ControlBar', () => {
  let component: ControlBarComponent;
  let fixture: ComponentFixture<ControlBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ControlBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ControlBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
