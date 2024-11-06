import { AfterViewInit, Component, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { DrawingService } from '@app/services/drawing/drawing.service';
import { MapDrawing } from 'src/const/const-map-drawing';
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
        const canvasFront = document.getElementById(MapDrawing.Front);
        if (canvasFront) {
            this.drawingService.contextFront = (canvasFront as HTMLCanvasElement).getContext(MapDrawing.TwoDimensions);
        }

        const canvasBack = document.getElementById(MapDrawing.Back);
        if (canvasBack) {
            this.drawingService.contextBack = (canvasBack as HTMLCanvasElement).getContext(MapDrawing.TwoDimensions);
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
        const canvasFront = this.elementRef.nativeElement.querySelector(MapDrawing.HFront);
        const canvasBack = this.elementRef.nativeElement.querySelector(MapDrawing.HBack);
        const parentElement = this.elementRef.nativeElement.parentElement;

        if (parentElement) {
            const rect = parentElement.getBoundingClientRect();

            this.pixelWidth = rect.width;
            this.pixelHeight = rect.height;

            this.drawingService.tileDimension = this.pixelWidth / this.mapSize;

            if (canvasFront) {
                canvasFront.width = rect.width;
                canvasFront.height = rect.height;
                this.drawingService.contextFront = canvasFront.getContext(MapDrawing.TwoDimensions);
            }

            if (canvasBack) {
                canvasBack.width = rect.width;
                canvasBack.height = rect.height;
                this.drawingService.contextBack = canvasBack.getContext(MapDrawing.TwoDimensions);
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
