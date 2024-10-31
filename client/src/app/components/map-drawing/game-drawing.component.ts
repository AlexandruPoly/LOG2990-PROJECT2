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
        const canvasFront = document.getElementById('canvasFront');
        if (canvasFront) {
            this.drawingService.contextFront = (canvasFront as HTMLCanvasElement).getContext('2d');
        }

        const canvasBack = document.getElementById('canvasBack');
        if (canvasBack) {
            this.drawingService.contextBack = (canvasBack as HTMLCanvasElement).getContext('2d');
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
        const canvasFront = this.elementRef.nativeElement.querySelector('#canvasFront');
        const canvasBack = this.elementRef.nativeElement.querySelector('#canvasBack');
        const parentElement = this.elementRef.nativeElement.parentElement;

        if (parentElement) {
            const rect = parentElement.getBoundingClientRect();

            this.pixelWidth = rect.width;
            this.pixelHeight = rect.height;

            this.drawingService.tileDimension = this.pixelWidth / this.mapSize;

            if (canvasFront) {
                canvasFront.width = rect.width;
                canvasFront.height = rect.height;
                this.drawingService.contextFront = canvasFront.getContext('2d');
            }

            if (canvasBack) {
                canvasBack.width = rect.width;
                canvasBack.height = rect.height;
                this.drawingService.contextBack = canvasBack.getContext('2d');
            }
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
