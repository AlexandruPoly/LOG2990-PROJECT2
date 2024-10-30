import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';

@Injectable({
    providedIn: 'root',
})
export class DrawingService {
    private _tileDimension: number;
    private _context: CanvasRenderingContext2D | null = null;

    private rectangleCoordinates: Coordinate[] = [];

    get context(): CanvasRenderingContext2D | null {
        return this._context;
    }

    get tileDimension(): number {
        return this._tileDimension;
    }

    set context(value: CanvasRenderingContext2D | null) {
        this._context = value;
    }

    set tileDimension(value: number) {
        this._tileDimension = value;
    }

    setStrokeSize(size: number) {
        if (this._context) {
            this._context.lineWidth = size;
        }
    }

    setStrokeColor(color: string) {
        if (this._context) {
            this._context.strokeStyle = color;
        }
    }

    clearCanvas() {
        if (this._context) {
            this._context.clearRect(0, 0, this._context.canvas.width, this._context.canvas.height);
        }
    }

    rectangleFromCoordinate(coord: Coordinate) {
        if (this._context) {
            this._context.strokeRect(
                this.invertCoordinate(this.coordinatesToPixels(coord)).x,
                this.invertCoordinate(this.coordinatesToPixels(coord)).y,
                this._tileDimension,
                this._tileDimension,
            );
            this._context.globalAlpha = 0.5;
            this._context.fillRect(
                this.invertCoordinate(this.coordinatesToPixels(coord)).x,
                this.invertCoordinate(this.coordinatesToPixels(coord)).y,
                this._tileDimension,
                this._tileDimension,
            );
            this._context.globalAlpha = 1;
        }
    }

    drawZoneOfRectangle() {
        if (this._context) {
            this._context.globalCompositeOperation = 'destination-out';
            for (const coord of this.rectangleCoordinates) {
                this._context.fillRect(
                    this.invertCoordinate(this.coordinatesToPixels(coord)).x,
                    this.invertCoordinate(this.coordinatesToPixels(coord)).y,
                    this._tileDimension,
                    this._tileDimension,
                );
            }
            this._context.globalCompositeOperation = 'source-over';
            this._context.globalAlpha = 0.5;
            this._context.fillStyle = 'green';
            for (const coord of this.rectangleCoordinates) {
                this._context.fillRect(
                    this.invertCoordinate(this.coordinatesToPixels(coord)).x,
                    this.invertCoordinate(this.coordinatesToPixels(coord)).y,
                    this._tileDimension,
                    this._tileDimension,
                );
            }
            this._context.globalAlpha = 1;
            this.rectangleCoordinates = [];
        }
    }

    drawImage(imageSrc: string, coord: Coordinate | undefined) {
        if (!coord) return;
        const image = new Image();
        image.src = imageSrc;
        image.onload = () => {
            if (this._context) {
                this._context.drawImage(
                    image,
                    this.invertCoordinate(this.coordinatesToPixels(coord)).x,
                    this.invertCoordinate(this.coordinatesToPixels(coord)).y,
                    this._tileDimension,
                    this._tileDimension,
                );
            }
        };
    }

    drawPathTileToTile(co1: Coordinate, co2: Coordinate) {
        if (this._context) {
            this._context.beginPath();
            this.moveToCenter(this.invertCoordinate(this.coordinatesToPixels(co1)));
            this.lineToCenter(this.invertCoordinate(this.coordinatesToPixels(co2)));
            this._context.stroke();
        }
    }

    private moveToCenter(coordinatePixel: Coordinate) {
        if (this._context) {
            this._context.moveTo(coordinatePixel.x + this._tileDimension / 2, coordinatePixel.y + this._tileDimension / 2);
        }
    }

    private lineToCenter(coordinatePixel: Coordinate) {
        if (this._context) {
            this._context.lineTo(coordinatePixel.x + this._tileDimension / 2, coordinatePixel.y + this._tileDimension / 2);
        }
    }

    private invertCoordinate(coordinate: Coordinate): Coordinate {
        return {
            x: coordinate.y,
            y: coordinate.x,
        };
    }

    private coordinatesToPixels(coordinate: Coordinate): Coordinate {
        return {
            x: coordinate.x * this._tileDimension,
            y: coordinate.y * this._tileDimension,
        };
    }
}
