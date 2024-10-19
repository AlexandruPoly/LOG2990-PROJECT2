import { Injectable } from '@angular/core';
import { DrawingService } from '@app/services/drawing/drawing.service';
import { Character } from '@app/interfaces/character';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    private characters: Character[] = [];
    constructor(private drawingService: DrawingService) {}

    drawAllCharacters(): void {
        this.characters.forEach((character) => {
            this.drawingService.drawImage(character.d4Attribute, { x: 0, y: 0 });
        });
    }
}
