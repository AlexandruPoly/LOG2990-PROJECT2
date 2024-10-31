// import { TestBed } from '@angular/core/testing';
// import { Coordinate } from '@app/interfaces/coordinate';
// import { DrawingService } from './drawing.service';

// describe('DrawingService', () => {
//     let service: DrawingService;
//     let mockContext: jasmine.SpyObj<CanvasRenderingContext2D>;
//     let originalImage: typeof Image;

//     const WIDTH = 800;
//     const HEIGHT = 600;

//     beforeEach(() => {
//         TestBed.configureTestingModule({
//             providers: [DrawingService],
//         });
//         service = TestBed.inject(DrawingService);

//         mockContext = jasmine.createSpyObj<CanvasRenderingContext2D>('CanvasRenderingContext2D', [
//             'clearRect',
//             'strokeRect',
//             'fillRect',
//             'beginPath',
//             'moveTo',
//             'lineTo',
//             'stroke',
//             'drawImage',
//         ]);

//         Object.defineProperty(mockContext, 'canvas', {
//             value: { width: WIDTH, height: HEIGHT } as HTMLCanvasElement,
//         });

//         service.context = mockContext;
//         service.tileDimension = 50;
//     });

//     beforeAll(() => {
//         originalImage = window.Image;
//     });

//     afterAll(() => {
//         window.Image = originalImage;
//     });

//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });

//     it('should set and get context', () => {
//         const newContext = {} as CanvasRenderingContext2D;
//         service.context = newContext;
//         expect(service.context).toBe(newContext);
//     });

//     it('should set and get tileDimension', () => {
//         service.tileDimension = 100;
//         const expected = 100;
//         expect(service.tileDimension).toBe(expected);
//     });

//     describe('setStrokeSize', () => {
//         const strokeSize = 5;
//         it('should set lineWidth on context', () => {
//             service.setStrokeSize(strokeSize);
//             expect(mockContext.lineWidth).toBe(strokeSize);
//         });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.setStrokeSize(strokeSize)).not.toThrow();
//         });
//     });

//     describe('setStrokeColor', () => {
//         it('should set strokeStyle on context', () => {
//             service.setStrokeColor('red');
//             expect(mockContext.strokeStyle).toBe('red');
//         });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.setStrokeColor('red')).not.toThrow();
//         });
//     });

//     describe('clearCanvas', () => {
//         it('should call clearRect with canvas dimensions', () => {
//             service.clearCanvas();
//             expect(mockContext.clearRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
//         });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.clearCanvas()).not.toThrow();
//         });
//     });

//     describe('rectangleFromCoordinate', () => {
//         // it('should call strokeRect with correct parameters', () => {
//         //     const coord: Coordinate = { x: 2, y: 3 };
//         //     service.rectangleFromCoordinate(coord);

//         //     const expectedX = service.tileDimension * coord.y;
//         //     const expectedY = service.tileDimension * coord.x;
//         //     const expectedWidth = service.tileDimension;
//         //     const expectedHeight = service.tileDimension;

//         //     expect(mockContext.strokeRect).toHaveBeenCalledWith(expectedX, expectedY, expectedWidth, expectedHeight);
//         //     expect(service['rectangleCoordinates']).toContain(coord);
//         // });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             const coord: Coordinate = { x: 2, y: 3 };
//             expect(() => service.rectangleFromCoordinate(coord)).not.toThrow();
//         });
//     });

//     describe('drawZoneOfRectangle', () => {
//         it('should draw and fill rectangles with correct operations', () => {
//             const coords: Coordinate[] = [
//                 { x: 1, y: 1 },
//                 { x: 2, y: 2 },
//             ];
//             service['rectangleCoordinates'] = [...coords];

//             service.drawZoneOfRectangle();

//             expect(mockContext.globalCompositeOperation).toBe('source-over');
//             expect(mockContext.globalAlpha).toBe(1);

//             coords.forEach((coord) => {
//                 const expectedX = service.tileDimension * coord.y;
//                 const expectedY = service.tileDimension * coord.x;

//                 expect(mockContext.fillRect).toHaveBeenCalledWith(expectedX, expectedY, service.tileDimension, service.tileDimension);
//             });

//             expect(service['rectangleCoordinates'].length).toBe(0);
//         });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.drawZoneOfRectangle()).not.toThrow();
//         });
//     });

//     describe('drawImage', () => {
//         // it('should draw image at correct position when loaded', () => {
//         //     const imageSrc = 'test-image.png';
//         //     const coord: Coordinate = { x: 1, y: 1 };

//         //     const mockImage = new Image();

//         //     spyOn(window, 'Image').and.returnValue(mockImage);

//         //     mockImage.onload = () => {
//         //         expect(mockContext.drawImage).toHaveBeenCalled();
//         //     };

//         //     service.drawImage(imageSrc, coord);
//         //     expect(mockImage.src).toBe(imageSrc);
//         // });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.drawImage('test.png', { x: 0, y: 0 })).not.toThrow();
//         });
//     });

//     describe('drawPathTileToTile', () => {
//         it('should draw a path from one tile to another', () => {
//             const co1: Coordinate = { x: 1, y: 1 };
//             const co2: Coordinate = { x: 2, y: 2 };

//             service.drawPathTileToTile(co1, co2);

//             const expectedStartX = service.tileDimension * co1.y + service.tileDimension / 2;
//             const expectedStartY = service.tileDimension * co1.x + service.tileDimension / 2;
//             const expectedEndX = service.tileDimension * co2.y + service.tileDimension / 2;
//             const expectedEndY = service.tileDimension * co2.x + service.tileDimension / 2;

//             expect(mockContext.beginPath).toHaveBeenCalled();
//             expect(mockContext.moveTo).toHaveBeenCalledWith(expectedStartX, expectedStartY);
//             expect(mockContext.lineTo).toHaveBeenCalledWith(expectedEndX, expectedEndY);
//             expect(mockContext.stroke).toHaveBeenCalled();
//         });

//         it('should not throw if context is null', () => {
//             service.context = null;
//             expect(() => service.drawPathTileToTile({ x: 0, y: 0 }, { x: 1, y: 1 })).not.toThrow();
//         });
//     });
// });
