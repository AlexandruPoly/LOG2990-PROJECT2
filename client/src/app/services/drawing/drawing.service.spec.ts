import { TestBed } from '@angular/core/testing';
import { DrawingService, Layer } from './drawing.service';
import { Coordinate } from '@app/interfaces/coordinate';

describe('DrawingService', () => {
    let service: DrawingService;
    let mockContextFront: CanvasRenderingContext2D;
    let mockContextBack: CanvasRenderingContext2D;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(DrawingService);

        mockContextFront = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
        mockContextBack = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;

        service.contextFront = mockContextFront;
        service.contextBack = mockContextBack;
        service.tileDimension = 50;
    });

    class MockImage {
        onload: () => void = () => {};
        set src(_src: string) {
            setTimeout(() => {
                this.onload();
            }, 0);
        }
    }

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set stroke size', () => {
        service.setStrokeSize(Layer.FRONT, 5);
        expect(mockContextFront.lineWidth).toBe(5);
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
        spyOn(window as any, 'Image').and.callFake(() => new MockImage());
        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, 10);
    });

    it('should call drawImage when context is defined and image is loaded', (done) => {
        service.contextFront = mockContextFront;
        spyOn(mockContextFront, 'drawImage');
        spyOn(window as any, 'Image').and.callFake(() => new MockImage());
        const imageSrc = 'data:image/png;base64,...';
        const coord: Coordinate = { x: 1, y: 1 };

        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, 10);
    });

    it('should set image src after onload is defined', (done) => {
        service.contextFront = mockContextFront;
        spyOn(mockContextFront, 'drawImage');
        const mockImage = new MockImage();
        spyOn(window as any, 'Image').and.returnValue(mockImage);
        const imageSrc = 'data:image/png;base64,...';
        const coord: Coordinate = { x: 1, y: 1 };

        service.drawImage(Layer.FRONT, imageSrc, coord);

        setTimeout(() => {
            expect(mockContextFront.drawImage).toHaveBeenCalled();
            done();
        }, 10);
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
        service.drawFullPath(Layer.FRONT, [{ x: 1, y: 1 }, { x: 2, y: 2 }]);
        expect(mockContextFront.beginPath).toHaveBeenCalled();
        expect(mockContextFront.stroke).toHaveBeenCalled();
    });

    it('should draw possible move', () => {
        spyOn(mockContextFront, 'strokeRect');
        spyOn(mockContextFront, 'fillRect');
        service.drawPossibleMove(Layer.FRONT, [{ x: 1, y: 1 }, { x: 2, y: 2 }]);
        expect(mockContextFront.strokeRect).toHaveBeenCalled();
        expect(mockContextFront.fillRect).toHaveBeenCalled();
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
        service.tileDimension = 100;
        expect(service.tileDimension).toBe(100);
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
        spyOn(service as any, 'moveToCenter');
        spyOn(service as any, 'lineToCenter');
        service.drawPathTileToTile(Layer.FRONT, { x: 1, y: 1 }, { x: 2, y: 2 });
        expect(service['moveToCenter']).toHaveBeenCalled();
        expect(service['lineToCenter']).toHaveBeenCalled();
    });

    it('should convert coordinates correctly', () => {
        service.tileDimension = 50;
        const coordPixels = service['coordinatesToPixels']({ x: 2, y: 3 });
        expect(coordPixels).toEqual({ x: 150, y: 100 });
    });

    it('should call moveTo with correct coordinates in moveToCenter', () => {
        const coordinatePixel: Coordinate = { x: 100, y: 100 };
        spyOn(mockContextFront, 'moveTo');
        (service as any)['moveToCenter'](Layer.FRONT, coordinatePixel);
        expect(mockContextFront.moveTo).toHaveBeenCalledWith(
            coordinatePixel.x + service.tileDimension / 2,
            coordinatePixel.y + service.tileDimension / 2
        );
    });

    it('should call lineTo with correct coordinates in lineToCenter', () => {
        const coordinatePixel: Coordinate = { x: 150, y: 150 };
        spyOn(mockContextFront, 'lineTo');
        (service as any)['lineToCenter'](Layer.FRONT, coordinatePixel);
        expect(mockContextFront.lineTo).toHaveBeenCalledWith(
            coordinatePixel.x + service.tileDimension / 2,
            coordinatePixel.y + service.tileDimension / 2
        );
    });
});
