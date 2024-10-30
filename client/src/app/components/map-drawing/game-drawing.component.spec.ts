import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { GameDrawingComponent } from './game-drawing.component';
import { DrawingService } from '@app/services/drawing/drawing.service';

describe('GameDrawingComponent', () => {
    let component: GameDrawingComponent;
    let fixture: ComponentFixture<GameDrawingComponent>;
    let drawingService: DrawingService;

    const WIDTH = 1170;
    const HEIGHT = 857;
    // const TILE_DIMENSION = 117;

    const mockElementRef = {
        nativeElement: {
            querySelector: jasmine.createSpy('querySelector').and.returnValue({
                getContext: jasmine.createSpy('getContext').and.returnValue({}),
            }),
            parentElement: {
                getBoundingClientRect: jasmine.createSpy('getBoundingClientRect').and.returnValue({
                    width: WIDTH,
                    height: HEIGHT,
                }),
            },
        },
    };

    // Mocking ResizeObserver
    class MockResizeObserver {
        private targets: Element[] = [];

        constructor(private callback: ResizeObserverCallback) {}

        observe(target: Element) {
            this.targets.push(target);
        }

        unobserve(target: Element) {
            this.targets = this.targets.filter((t) => t !== target);
        }

        disconnect() {
            this.targets = [];
        }

        triggerResize() {
            const entries: ResizeObserverEntry[] = this.targets.map((target) => ({
                target,
                contentRect: {
                    width: WIDTH,
                    height: HEIGHT,
                    top: 0,
                    left: 0,
                    bottom: WIDTH,
                    right: HEIGHT,
                    x: 0,
                    y: 0,
                    toJSON: () => {
                        // Test
                    },
                },
                borderBoxSize: [],
                contentBoxSize: [],
                devicePixelContentBoxSize: [],
            }));
            this.callback(entries, this);
        }
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [GameDrawingComponent],
            providers: [
                { provide: ElementRef, useValue: mockElementRef },
                { provide: ResizeObserver, useValue: MockResizeObserver },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        const canvas = document.createElement('canvas');
        canvas.id = 'myCanvas';
        document.body.appendChild(canvas);

        fixture = TestBed.createComponent(GameDrawingComponent);
        component = fixture.componentInstance;
        drawingService = TestBed.inject(DrawingService);

        component.mapSize = 10;

        fixture.detectChanges();
    });

    afterEach(() => {
        const canvas = document.getElementById('myCanvas');
        if (canvas) {
            if (canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
            }
        }
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set drawingService.context in ngOnInit', () => {
        const canvas1 = document.getElementById('canvasFront') as HTMLCanvasElement;
        const getContextSpy = spyOn(canvas1, 'getContext').and.returnValue({} as CanvasRenderingContext2D);

        component.ngOnInit();

        expect(getContextSpy).toHaveBeenCalledWith('2d');
        expect(drawingService.contextFront).toBeDefined();
    });

    // it('should set up canvas dimensions correctly in setupCanvas', () => {
    //     const canvas = component['elementRef'].nativeElement.querySelector('canvas');

    //     component.ngAfterViewInit();

    //     expect(component.pixelWidth).toBe(WIDTH);
    //     expect(component.pixelHeight).toBe(HEIGHT);
    //     expect(canvas.width).toBe(WIDTH);
    //     expect(canvas.height).toBe(HEIGHT);
    //     expect(drawingService.tileDimension).toBe(TILE_DIMENSION);
    //     expect(drawingService.context).toBeDefined();
    // });

    it('should observe resize on ngAfterViewInit', () => {
        const observeSpy = spyOn(ResizeObserver.prototype, 'observe').and.callThrough();

        component.ngAfterViewInit();

        expect(observeSpy).toHaveBeenCalled();
    });

    it('should disconnect resizeObserver on ngOnDestroy', () => {
        component.ngAfterViewInit();

        const disconnectSpy = spyOn(component['resizeObserver'], 'disconnect');

        component.ngOnDestroy();

        expect(disconnectSpy).toHaveBeenCalled();
    });
});
