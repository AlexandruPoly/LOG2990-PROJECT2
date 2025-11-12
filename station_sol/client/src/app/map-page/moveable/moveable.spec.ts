import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MoveableComponent } from './moveable';
import { ComponentFixtureAutoDetect } from '@angular/core/testing';

describe('Moveable', () => {
  let component: MoveableComponent;
  let fixture: ComponentFixture<MoveableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveableComponent],
      providers: [{ provide: ComponentFixtureAutoDetect, useValue: true }],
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

    expect(component.buttonSide).toBe('right');
  });

  it('toggle hides to correct side when positioned on right half', () => {
    component.initialX = window.innerWidth - component.width - 10;
    component.ngOnInit();
    expect(component.buttonSide).toBe('left');
    component.toggle();
    expect(component.isHidden).toBeTrue();

    expect(component.state).toBe('hidden-right');
    component.toggle();
    expect(component.isHidden).toBeFalse();
  });

  it('onPointerDown returns early on non-primary button', () => {
    component.ngOnInit();
    component.onPointerDown(
      new PointerEvent('pointerdown', { button: 1, pointerId: 3 }) as PointerEvent,
    );
    expect(component.getIsDragging()).toBeFalse();
  });

  it('onPointerDown with primary button starts dragging when target is valid', () => {
    component.ngOnInit();
    const dragEl = document.createElement('div');
    dragEl.className = 'drag-box';
    (dragEl as HTMLElement & { setPointerCapture: (id: number) => void }).setPointerCapture =
      () => {};
    (
      component as unknown as { host: { nativeElement: HTMLElement } }
    ).host.nativeElement.appendChild(dragEl);
    const ev = new PointerEvent('pointerdown', { button: 0, pointerId: 5 });
    Object.defineProperty(ev, 'target', { value: dragEl });
    component.onPointerDown(ev as PointerEvent);
    expect(component.getIsDragging()).toBeTrue();
  });

  it('onPointerDown returns early if already dragging', () => {
    component.ngOnInit();
    (component as unknown as { pointerId: number | null }).pointerId = 123;
    component.onPointerDown(
      new PointerEvent('pointerdown', { button: 0, pointerId: 123 }) as PointerEvent,
    );
    expect(component.getIsDragging()).toBeFalse();
  });

  it('drag clamps within window bounds', () => {
    component.ngOnInit();

    const dragEl = document.createElement('div');
    dragEl.className = 'drag-box';
    (
      component as unknown as { host: { nativeElement: HTMLElement } }
    ).host.nativeElement.appendChild(dragEl);

    const startEvent = new PointerEvent('pointerdown', {
      clientX: component.initialX + 5,
      clientY: component.initialY + 5,
      pointerId: 1,
      bubbles: true,
    });
    dragEl.dispatchEvent(startEvent);

    const moveEvent = new PointerEvent('pointermove', {
      clientX: window.innerWidth + 500,
      clientY: window.innerHeight + 500,
      pointerId: 1,
      bubbles: true,
    });
    document.dispatchEvent(moveEvent);

    const upEvent = new PointerEvent('pointerup', {
      clientX: window.innerWidth + 500,
      clientY: window.innerHeight + 500,
      pointerId: 1,
      bubbles: true,
    });
    document.dispatchEvent(upEvent);

    const transform = component.getTransform();
    const nums = /translate\((\d+)px, (\d+)px\)/.exec(transform)!;
    const x = parseInt(nums[1], 10);
    const y = parseInt(nums[2], 10);
    expect(x).toBeLessThanOrEqual(window.innerWidth - component.width);
    expect(y).toBeLessThanOrEqual(window.innerHeight - component.height);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
  });

  it('drag can exceed bounds when clampToWindow is false', () => {
    component.clampToWindow = false;
    component.ngOnInit();

    (component as unknown as { pointerId: number | null }).pointerId = 99;
    (component as unknown as { startOffsetX: number }).startOffsetX = 0;
    (component as unknown as { startOffsetY: number }).startOffsetY = 0;

    component.onPointerMove({
      pointerId: 99,
      clientX: window.innerWidth + 500,
      clientY: window.innerHeight + 500,
      preventDefault: () => {},
    } as unknown as PointerEvent);
    const transform = component.getTransform();
    const nums = /translate\((\d+)px, (\d+)px\)/.exec(transform)!;
    const x = parseInt(nums[1], 10);
    const y = parseInt(nums[2], 10);

    expect(x).toBeGreaterThan(window.innerWidth - component.width);
    expect(y).toBeGreaterThan(window.innerHeight - component.height);
  });

  it('onPointerMove does nothing when hidden', () => {
    component.ngOnInit();
    (component as unknown as { pointerId: number | null }).pointerId = 7;
    (component as unknown as { startOffsetX: number }).startOffsetX = 0;
    (component as unknown as { startOffsetY: number }).startOffsetY = 0;
    component.state = 'hidden-left';
    const movedSpy = spyOn(component.moved, 'emit');
    const before = component.getTransform();
    component.onPointerMove({
      pointerId: 7,
      clientX: 200,
      clientY: 150,
      preventDefault: () => {},
    } as unknown as PointerEvent);
    const after = component.getTransform();
    expect(after).toBe(before);
    expect(movedSpy).not.toHaveBeenCalled();
  });

  it('toggle hides to left when positioned on left half', () => {
    component.initialX = 10;
    component.ngOnInit();
    expect(component.buttonSide).toBe('right');
    component.toggle();
    expect(component.state).toBe('hidden-left');
  });
});
