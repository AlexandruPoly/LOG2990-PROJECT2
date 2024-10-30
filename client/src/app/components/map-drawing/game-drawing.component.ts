import { Component, ElementRef, Input, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { DrawingService } from '@app/services/drawing/drawing.service';

@Component({
    selector: 'app-drawing-map',
    standalone: true,
    templateUrl: './game-drawing.component.html',
    styleUrls: ['./game-drawing.component.scss'],
})
export class GameDrawingComponent implements OnInit, AfterViewInit, OnDestroy {
    @Input() mapSize: number;
    tileDimension: number;
    pixelWidth: number;
    pixelHeight: number;

    private resizeObserver: ResizeObserver;

    constructor(
        private elementRef: ElementRef,
        private drawingService: DrawingService,
    ) {}

    ngOnInit(): void {
        const canvas = document.getElementById('myCanvas');
        if (canvas) {
            this.drawingService.context = (canvas as HTMLCanvasElement).getContext('2d');
        }
    }

    ngAfterViewInit(): void {
        this.setupCanvas();
        this.observeResize();
    }

    ngOnDestroy() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
    }

    private setupCanvas() {
        const canvas = this.elementRef.nativeElement.querySelector('canvas');
        const parentElement = this.elementRef.nativeElement.parentElement;

        if (parentElement) {
            const rect = parentElement.getBoundingClientRect();

            this.pixelWidth = rect.width;
            this.pixelHeight = rect.height;
            canvas.width = rect.width;
            canvas.height = rect.height;

            this.drawingService.tileDimension = this.pixelWidth / this.mapSize;

            this.drawingService.context = canvas.getContext('2d');
        }
    }

    private observeResize() {
        const parentElement = this.elementRef.nativeElement.parentElement;

        if (parentElement) {
            this.resizeObserver = new ResizeObserver(() => {
                this.setupCanvas();
            });

            this.resizeObserver.observe(parentElement);
        }
    }
}
