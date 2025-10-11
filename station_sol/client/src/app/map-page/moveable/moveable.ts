import { Component, EventEmitter, Input, Output, signal, ElementRef, Inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LogMessage } from '../../interfaces/log-message';
import { Subscription } from 'rxjs';
import { LogsService } from '../../services/logs/logs';

@Component({
  selector: 'app-moveable',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './moveable.html',
  styleUrls: ['./moveable.scss']
})

export class MoveableComponent {
  /** User visible title */
  @Input() title = 'Box';
  /** width & height in px */
  @Input() width = 300;
  @Input() height = 180;
  /** initial top-left position in px relative to viewport */
  @Input() initialX = 40;
  @Input() initialY = 80;
  /** clamp to viewport bounds when dragging */
  @Input() clampToWindow = true;
  @Input() hideable = false;
  @Input() icon = 'close';

  /** emit when the box moves (x, y) */
  @Output() moved = new EventEmitter<{ x: number; y: number }>();

  // reactive state with signals
  private x = signal(this.initialX);
  private y = signal(this.initialY);
  isDragging = signal(false);
  state: 'visible' | 'hidden-left' | 'hidden-right' = 'visible';
  closedIcon = '';
  toggledX = this.initialX;

  transform = computed(() => `translate(${this.x()}px, ${this.y()}px)`);  // helper getter functions for template binding
  
  private pointerId: number | null = null;
  private startOffsetX = 0;
  private startOffsetY = 0;

  logs: LogMessage[] = [];
  private sub?: Subscription;
  
  constructor(private host: ElementRef<HTMLElement>, private logsService: LogsService) {}

  ngOnInit() {
    this.x.set(this.initialX);
    this.y.set(this.initialY);
    this.closedIcon = this.buttonSide=='left' ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left';
  
    this.sub = this.logsService.connect().subscribe({
      next: (log) => {
        this.logs.push(log);
        if (this.logs.length > 20) this.logs.shift();
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  
  
  getTransform() { return this.transform(); }
  getIsDragging() { return this.isDragging(); }

  onPointerDown(ev: PointerEvent) {
    // only start drag on primary button/touch
    if (this.pointerId !== null) return; // already dragging
    if (ev.button && ev.button !== 0) return;

    const el = (this.host.nativeElement as HTMLElement).querySelector('.drag-box') as HTMLElement;
    if (!el) return;

    // capture pointer events
    (ev.target as Element).setPointerCapture?.(ev.pointerId);
    this.pointerId = ev.pointerId;
    this.isDragging.set(true);

    // compute offset between pointer and current top-left of box
    const rect = el.getBoundingClientRect();
    this.startOffsetX = ev.clientX - rect.left;
    this.startOffsetY = ev.clientY - rect.top;

    // attach listeners on document for pointermove/up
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
      this.closedIcon = this.buttonSide=='left' ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left';
    }
  }

  onPointerUp(ev: PointerEvent) {
    if (this.pointerId !== ev.pointerId) return;
    this.pointerId = null;
    this.isDragging.set(false);
    try {
      (ev.target as Element).releasePointerCapture?.(ev.pointerId);
    } catch { /* ignore */ }
  }

  toggle() {
    const distance = this.width; // sliding distance

    if (this.state === 'visible') {
      this.toggledX = this.x(); // save actual position

      const screenWidth = window.innerWidth;
      const centerX = this.x() + this.width / 2;

      if (centerX < screenWidth / 2) {
        // component on left → slide on left
        this.x.set(-distance);
        this.state = 'hidden-left';
      } else {
        // component on right → slide on right
        this.x.set(screenWidth);
        this.state = 'hidden-right';
      }

    } else {
      // show at last position
      this.x.set(this.toggledX);
      this.state = 'visible';
    }
  }


  get isHidden() {
    return this.state !== 'visible';
  }

  get buttonSide(): 'left' | 'right' {
    const x = this.x(); // actual position
    const screenWidth = window.innerWidth;

    // if component is closer to left edge → button on right
    return x + this.width / 2 < screenWidth / 2 ? 'right' : 'left';
  }

}