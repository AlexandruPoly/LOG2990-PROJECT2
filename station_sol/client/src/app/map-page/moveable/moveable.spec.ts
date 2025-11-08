import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MoveableComponent } from './moveable';

describe('Moveable', () => {
  let component: MoveableComponent;
  let fixture: ComponentFixture<MoveableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MoveableComponent);
    component = fixture.componentInstance;
    component.width = 100;
    component.height = 50;
    component.initialX = 10;
    component.initialY = 20;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggle should hide then show back', () => {
    component.ngOnInit();
    expect(component.isHidden).toBeFalse();
    component.toggle();
    expect(component.isHidden).toBeTrue();
    component.toggle();
    expect(component.isHidden).toBeFalse();
  });

  it('buttonSide should be right when near left edge', () => {
    component.ngOnInit();
    // initialX=10, width=100, typical innerWidth ~ 1024 so button should be on right
    expect(component.buttonSide).toBe('right');
  });
});
