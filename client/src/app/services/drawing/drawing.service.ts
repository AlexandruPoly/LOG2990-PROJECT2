import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';

export enum Layer {
    FRONT,
    BACK,
}

@Injectable({
    providedIn: 'root',
})
export class DrawingService {
    private _tileDimension: number;
    private _contextFront: CanvasRenderingContext2D | null = null;
    private _contextBack: CanvasRenderingContext2D | null = null;

    get contextFront(): CanvasRenderingContext2D | null {
        return this._contextFront;
    }

    get contextBack(): CanvasRenderingContext2D | null {
        return this._contextBack;
    }

    get tileDimension(): number {
        return this._tileDimension;
    }

    set contextFront(value: CanvasRenderingContext2D | null) {
        this._contextFront = value;
    }

    set contextBack(value: CanvasRenderingContext2D | null) {
        this._contextBack = value;
    }

    set tileDimension(value: number) {
        this._tileDimension = value;
    }

    setStrokeSize(layer: Layer, size: number) {
        const context = this.getContext(layer);
        if (context) {
            context.lineWidth = size;
        }
    }

    setStrokeColor(layer: Layer, color: string) {
        const context = this.getContext(layer);
        if (context) {
            context.strokeStyle = color;
        }
    }

    clearCanvas(layer: Layer) {
        const context = this.getContext(layer);
        if (context) {
            context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        }
    }

    clearAllCanvas() {
        this.clearCanvas(Layer.FRONT);
        this.clearCanvas(Layer.BACK);
    }

    rectangleFromCoordinate(layer: Layer, coord: Coordinate) {
        const context = this.getContext(layer);
        if (context) {
            context.strokeRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            context.globalAlpha = 0.5;
            context.fillRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            context.globalAlpha = 1;
        }
    }

    drawImage(layer: Layer, imageSrc: string, coord: Coordinate | undefined) {
        const context = this.getContext(layer);
        if (!coord) return;
        const image = new Image();
        image.src = imageSrc;
        image.onload = () => {
            if (context) {
                context.drawImage(
                    image,
                    this.coordinatesToPixels(coord).x,
                    this.coordinatesToPixels(coord).y,
                    this._tileDimension,
                    this._tileDimension,
                );
            }
        };
    }

    drawPathTileToTile(layer: Layer, co1: Coordinate, co2: Coordinate) {
        const context = this.getContext(layer);
        if (context) {
            this.moveToCenter(layer, this.coordinatesToPixels(co1));
            this.lineToCenter(layer, this.coordinatesToPixels(co2));
        }
    }

    drawHoverZone(layer: Layer, coord: Coordinate) {
        const context = this.getContext(layer);
        if (context) {
            context.strokeStyle = 'cyan';
            context.lineWidth = 2;
            context.strokeRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
        }
    }

    drawFullPath(layer: Layer, path: Coordinate[]) {
        const context = this.getContext(layer);
        const lineStrokeSize = 10;
        this.setStrokeSize(layer, lineStrokeSize);
        this.setStrokeColor(layer, 'White');
        const lineDashSize = 10;

        if (context) {
            context.setLineDash([lineDashSize, lineDashSize * 2]);
            context.beginPath();
            this.moveToCenter(layer, this.coordinatesToPixels(path[0]));
            for (let i = 1; i < path.length; i++) {
                this.lineToCenter(layer, this.coordinatesToPixels(path[i]));
            }
            context.stroke();
            context.setLineDash([]);

            // context.lineWidth = 7;
            // let middlePixelCoord = this.coordinatesToPixels(path[path.length - 1]);
            // middlePixelCoord.x += this._tileDimension / 2;
            // middlePixelCoord.y += this._tileDimension / 2;

            // context.beginPath();
            // context.moveTo(middlePixelCoord.x - this._tileDimension/4, middlePixelCoord.y - this.tileDimension/4);
            // context.lineTo(middlePixelCoord.x + this._tileDimension/4, middlePixelCoord.y + this.tileDimension/4);
            // context.moveTo(middlePixelCoord.x + this._tileDimension/4, middlePixelCoord.y - this.tileDimension/4);
            // context.lineTo(middlePixelCoord.x - this._tileDimension/4, middlePixelCoord.y + this.tileDimension/4);
            // context.stroke();
        }
    }

    drawPossibleMove(layer: Layer, coords: Coordinate[]) {
        const context = this.getContext(layer);

        if (context) {
            context.lineWidth = 10;
            context.fillStyle = 'lime';
            context.strokeStyle = 'lime';
            for (const coord of coords) {
                context.strokeRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }

            context.globalCompositeOperation = 'destination-out';
            for (const coord of coords) {
                context.fillRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }
            context.globalCompositeOperation = 'source-over';

            context.globalAlpha = 0.5;
            context.fillStyle = 'green';
            for (const coord of coords) {
                context.fillRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }
            context.globalAlpha = 1;
        }
    }

    drawPossibleAction(layer: Layer, coords: Coordinate[]) {
        const context = this.getContext(layer);

        if (context) {
            context.lineWidth = 10;
            context.fillStyle = 'blue';
            context.strokeStyle = 'blue';
            for (const coord of coords) {
                context.strokeRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }

            context.globalCompositeOperation = 'destination-out';
            for (const coord of coords) {
                context.fillRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }
            context.globalCompositeOperation = 'source-over';

            context.globalAlpha = 0.5;
            context.fillStyle = 'blue';
            for (const coord of coords) {
                context.fillRect(this.coordinatesToPixels(coord).x, this.coordinatesToPixels(coord).y, this._tileDimension, this._tileDimension);
            }
            context.globalAlpha = 1;
        }
    }

    private getContext(layer: Layer): CanvasRenderingContext2D | null {
        return layer === Layer.FRONT ? this._contextFront : this._contextBack;
    }

    private moveToCenter(layer: Layer, coordinatePixel: Coordinate) {
        const context = this.getContext(layer);
        if (context) {
            context.moveTo(coordinatePixel.x + this._tileDimension / 2, coordinatePixel.y + this._tileDimension / 2);
        }
    }

    private lineToCenter(layer: Layer, coordinatePixel: Coordinate) {
        const context = this.getContext(layer);
        if (context) {
            context.lineTo(coordinatePixel.x + this._tileDimension / 2, coordinatePixel.y + this._tileDimension / 2);
        }
    }

    private coordinatesToPixels(coordinate: Coordinate): Coordinate {
        // Invert x and y because of the way the canvas is drawn
        return {
            x: coordinate.y * this._tileDimension,
            y: coordinate.x * this._tileDimension,
        };
    }
}
