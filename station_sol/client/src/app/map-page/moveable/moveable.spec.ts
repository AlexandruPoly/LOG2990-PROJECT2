import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveableComponent } from './moveable';

describe('Moveable', () => {
  let component: MoveableComponent;
  let fixture: ComponentFixture<MoveableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoveableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
