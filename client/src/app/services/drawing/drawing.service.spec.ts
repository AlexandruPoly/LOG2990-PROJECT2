import { TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { DrawingService, Layer } from './drawing.service';

describe('DrawingService', () => {
    let service: DrawingService;
    let mockContextFront: CanvasRenderingContext2D;
    let mockContextBack: CanvasRenderingContext2D;
    const TIMEOUT_DURATION = 10;
    const TILE_DIMENSION = 50;
    const STROKE_SIZE = 5;
    const TILE_DIMENSION_LARGE = 100;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(DrawingService);

        mockContextFront = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
        mockContextBack = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;

        service.contextFront = mockContextFront;
        service.contextBack = mockContextBack;
        service.tileDimension = TILE_DIMENSION;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).Image = MockImage;
    });

    class MockImage {
        set src(_src: string) {
            setTimeout(() => {
                this.onload();
            }, 0);
        }
        // Méthode vide nécessaire pour les tests
        onload: () => void = () => {
            // Empty
        };
    }

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set stroke size', () => {
        service.setStrokeSize(Layer.FRONT, STROKE_SIZE);
        expect(mockContextFront.lineWidth).toBe(STROKE_SIZE);
    });

    it('should set stroke color', () => {
        service.setStrokeColor(Layer.BACK, 'red');
        expect(mockContextBack.strokeStyle).toBe('#ff0000'); // Updated expected value
    });

    it('should clear canvas', () => {
        spyOn(mockContextFront, 'clearRect');
        service.clearCanvas(Layer.FRONT);
        expect(mockContextFront.clearRect).toHaveBeenCalledWith(0, 0, mockContextFront.canvas.width, mockContextFront.canvas.height);
    });

    it('should clear all canvases', () => {
        spyOn(service, 'clearCanvas');
        service.clearAllCanvas();
        expect(service.clearCanvas).toHaveBeenCalledWith(Layer.FRONT);
        expect(service.clearCanvas).toHaveBeenCalledWith(Layer.BACK);
    });

    it('should draw rectangle from coordinate', () => {
        spyOn(mockContextFront, 'strokeRect');
        spyOn(mockContextFront, 'fillRect');
        service.rectangleFromCoordinate(Layer.FRONT, { x: 1, y: 1 });
        expect(mockContextFront.strokeRect).toHaveBeenCalled();
        expect(mockContextFront.fillRect).toHaveBeenCalled();
    });

    it('should draw image', (done) => {
        const imageSrc = 'data:image/png;base64,...';
        const coord: Coordinate = { x: 1, y: 1 };
        spyOn(mockContextFront, 'drawImage');
        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, TIMEOUT_DURATION);
    });

    it('should call drawImage when context is defined and image is loaded', (done) => {
        service.contextFront = mockContextFront;
        spyOn(mockContextFront, 'drawImage');
        const imageSrc = 'data:image/png;base64,...';
        const coord: Coordinate = { x: 1, y: 1 };

        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, TIMEOUT_DURATION);
    });

    it('should set image src after onload is defined', (done) => {
        service.contextFront = mockContextFront;
        spyOn(mockContextFront, 'drawImage');
        const mockImage = new MockImage() as unknown as HTMLImageElement;
        spyOn(window, 'Image').and.returnValue(mockImage);
        const imageSrc = 'data:image/png;base64,...';
        const coord: Coordinate = { x: 1, y: 1 };

        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, TIMEOUT_DURATION);
    });

    it('should draw path tile to tile', () => {
        spyOn(mockContextFront, 'moveTo');
        spyOn(mockContextFront, 'lineTo');
        service.drawPathTileToTile(Layer.FRONT, { x: 1, y: 1 }, { x: 2, y: 2 });
        expect(mockContextFront.moveTo).toHaveBeenCalled();
        expect(mockContextFront.lineTo).toHaveBeenCalled();
    });

    it('should draw hover zone', () => {
        spyOn(mockContextFront, 'strokeRect');
        service.drawHoverZone(Layer.FRONT, { x: 1, y: 1 });
        expect(mockContextFront.strokeRect).toHaveBeenCalled();
    });

    it('should draw full path', () => {
        spyOn(mockContextFront, 'beginPath');
        spyOn(mockContextFront, 'stroke');
        service.drawFullPath(Layer.FRONT, [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ]);
        expect(mockContextFront.beginPath).toHaveBeenCalled();
        expect(mockContextFront.stroke).toHaveBeenCalled();
    });

    it('should draw possible move', () => {
        spyOn(mockContextFront, 'strokeRect');
        spyOn(mockContextFront, 'fillRect');
        service.drawPossibleMove(Layer.FRONT, [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ]);
        expect(mockContextFront.strokeRect).toHaveBeenCalled();
        expect(mockContextFront.fillRect).toHaveBeenCalled();
    });

    it('should draw possible action', () => {
        spyOn(mockContextFront, 'strokeRect');
        spyOn(mockContextFront, 'fillRect');

        const coords: Coordinate[] = [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ];

        service.drawPossibleAction(Layer.FRONT, coords);

        expect(mockContextFront.strokeRect).toHaveBeenCalledTimes(coords.length);
        expect(mockContextFront.fillRect).toHaveBeenCalledTimes(coords.length * 2);
        expect(mockContextFront.globalCompositeOperation).toBe('source-over');
        expect(mockContextFront.globalAlpha).toBe(1);
    });

    it('should get and set contextFront', () => {
        service.contextFront = mockContextFront;
        expect(service.contextFront).toBe(mockContextFront);
    });

    it('should get and set contextBack', () => {
        service.contextBack = mockContextBack;
        expect(service.contextBack).toBe(mockContextBack);
    });

    it('should get and set tileDimension', () => {
        service.tileDimension = TILE_DIMENSION_LARGE;
        expect(service.tileDimension).toBe(TILE_DIMENSION_LARGE);
    });

    it('should return null if the context is not defined', () => {
        service.contextFront = null;
        expect(service['getContext'](Layer.FRONT)).toBeNull();
    });

    it('should handle drawImage with an undefined coordinate', () => {
        spyOn(mockContextFront, 'drawImage');
        service.drawImage(Layer.FRONT, 'imageSrc', undefined);
        expect(mockContextFront.drawImage).not.toHaveBeenCalled();
    });

    it('should call moveToCenter and lineToCenter in drawPathTileToTile', () => {
        spyOn(service as unknown as { moveToCenter: (layer: Layer, coord: Coordinate) => void }, 'moveToCenter');
        spyOn(service as unknown as { lineToCenter: (layer: Layer, coord: Coordinate) => void }, 'lineToCenter');
        service.drawPathTileToTile(Layer.FRONT, { x: 1, y: 1 }, { x: 2, y: 2 });
        expect((service as unknown as { moveToCenter: (layer: Layer, coord: Coordinate) => void }).moveToCenter).toHaveBeenCalled();
        expect((service as unknown as { lineToCenter: (layer: Layer, coord: Coordinate) => void }).lineToCenter).toHaveBeenCalled();
    });

    it('should convert coordinates correctly', () => {
        service.tileDimension = TILE_DIMENSION;
        const coordPixels = service['coordinatesToPixels']({ x: 2, y: 3 });
        expect(coordPixels).toEqual({ x: 150, y: 100 });
    });

    it('should call moveTo with correct coordinates in moveToCenter', () => {
        const coordinatePixel: Coordinate = { x: 100, y: 100 };
        spyOn(mockContextFront, 'moveTo');
        (service as unknown as { moveToCenter: (layer: Layer, coord: Coordinate) => void }).moveToCenter(Layer.FRONT, coordinatePixel);
        expect(mockContextFront.moveTo).toHaveBeenCalledWith(
            coordinatePixel.x + service.tileDimension / 2,
            coordinatePixel.y + service.tileDimension / 2,
        );
    });

    it('should call lineTo with correct coordinates in lineToCenter', () => {
        const coordinatePixel: Coordinate = { x: 150, y: 150 };
        spyOn(mockContextFront, 'lineTo');
        (service as unknown as { lineToCenter: (layer: Layer, coord: Coordinate) => void }).lineToCenter(Layer.FRONT, coordinatePixel);
        expect(mockContextFront.lineTo).toHaveBeenCalledWith(
            coordinatePixel.x + service.tileDimension / 2,
            coordinatePixel.y + service.tileDimension / 2,
        );
    });
});
