import {
  Component,
  EventEmitter,
  Input,
  Output,
  signal,
  ElementRef,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-moveable',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './moveable.html',
  styleUrls: ['./moveable.scss'],
})
export class MoveableComponent {
  @Input() title = 'Box';

  @Input() width = 300;
  @Input() height = 180;

  @Input() initialX = 40;
  @Input() initialY = 80;

  @Input() clampToWindow = true;
  @Input() hideable = false;
  @Input() icon = 'close';
  @Input() highlightColor?: string;
  @Input() disableHover = false;

  @Output() moved = new EventEmitter<{ x: number; y: number }>();

  private x = signal(this.initialX);
  private y = signal(this.initialY);
  isDragging = signal(false);
  state: 'visible' | 'hidden-left' | 'hidden-right' = 'visible';
  closedIcon = '';
  toggledX = this.initialX;
  private animateTimer: ReturnType<typeof setTimeout> | null = null;
  isAnimating = false;

  transform = computed(() => `translate(${this.x()}px, ${this.y()}px)`);

  private pointerId: number | null = null;
  private startOffsetX = 0;
  private startOffsetY = 0;

  constructor(private host: ElementRef<HTMLElement>) {}

  ngOnInit() {
    this.x.set(this.initialX);
    this.y.set(this.initialY);
    this.closedIcon =
      this.buttonSide == 'left' ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left';
  }

  getTransform() {
    return this.transform();
  }
  getIsDragging() {
    return this.isDragging();
  }

  onPointerDown(ev: PointerEvent) {
    if (this.pointerId !== null) return;
    if (ev.button && ev.button !== 0) return;

    const el = (this.host.nativeElement as HTMLElement).querySelector('.drag-box') as HTMLElement;
    if (!el) return;

    (ev.target as Element).setPointerCapture?.(ev.pointerId);
    this.pointerId = ev.pointerId;
    this.isDragging.set(true);

    const rect = el.getBoundingClientRect();
    this.startOffsetX = ev.clientX - rect.left;
    this.startOffsetY = ev.clientY - rect.top;

    const onMove = (e: PointerEvent) => this.onPointerMove(e);
    const onUp = (e: PointerEvent) => {
      this.onPointerUp(e);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    };

    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);

    ev.preventDefault();
  }

  onPointerMove(ev: PointerEvent) {
    if (this.pointerId !== ev.pointerId) return;
    ev.preventDefault();

    let newX = ev.clientX - this.startOffsetX;
    let newY = ev.clientY - this.startOffsetY;

    if (this.clampToWindow) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = this.width;
      const h = this.height;
      newX = Math.max(0, Math.min(newX, vw - w));
      newY = Math.max(0, Math.min(newY, vh - h));
    }
    if (this.state == 'visible') {
      this.x.set(newX);
      this.y.set(newY);
      this.moved.emit({ x: this.x(), y: this.y() });
      this.closedIcon =
        this.buttonSide == 'left' ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left';
    }
  }

  onPointerUp(ev: PointerEvent) {
    if (this.pointerId !== ev.pointerId) return;
    this.pointerId = null;
    this.isDragging.set(false);
    try {
      (ev.target as Element).releasePointerCapture?.(ev.pointerId);
    } catch {
      void 0;
    }
  }

  toggle() {
    // Enable smooth animation for the toggle movement only
    this.startAnimation();
    const distance = this.width;

    if (this.state === 'visible') {
      this.toggledX = this.x();

      const screenWidth = window.innerWidth;
      const centerX = this.x() + this.width / 2;

      if (centerX < screenWidth / 2) {
        this.x.set(-distance);
        this.state = 'hidden-left';
      } else {
        this.x.set(screenWidth);
        this.state = 'hidden-right';
      }
    } else {
      this.x.set(this.toggledX);
      this.state = 'visible';
    }
    this.endAnimationLater();
  }

  get isHidden() {
    return this.state !== 'visible';
  }

  get buttonSide(): 'left' | 'right' {
    const x = this.x();
    const screenWidth = window.innerWidth;

    return x + this.width / 2 < screenWidth / 2 ? 'right' : 'left';
  }

  private startAnimation() {
    if (this.animateTimer) {
      clearTimeout(this.animateTimer);
    }
    this.isAnimating = true;
  }

  private endAnimationLater(duration = 300) {
    if (this.animateTimer) clearTimeout(this.animateTimer);
    this.animateTimer = setTimeout(() => {
      this.isAnimating = false;
      this.animateTimer = null;
    }, duration);
  }
}
