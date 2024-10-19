import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { DrawingService } from '@app/services/drawing/drawing.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    constructor(private drawingService: DrawingService) {}

    handleLeftClick(coordinate: Coordinate): void {
        this.drawingService.drawImage('/assets/characters/PERSO2.png', coordinate);
        console.log('Left Click at:', coordinate);
    }

    handleRightClick(coordinate: Coordinate): void {
        console.log('Right Click at:', coordinate);
    }

    handleLeftEnter(coordinate: Coordinate): void {
        console.log('Left Enter at:', coordinate);
    }

    handleRightEnter(coordinate: Coordinate): void {
        console.log('Right Enter at:', coordinate);
    }

    handleMouseUp(coordinate: Coordinate): void {
        console.log('Mouse Up at:', coordinate);
    }
}
