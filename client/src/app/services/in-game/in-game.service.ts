import { Injectable } from '@angular/core';
import { DrawingService } from '@app/services/drawing/drawing.service';
import { Character } from '@common/character';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    constructor(
        private drawingService: DrawingService,
        private socketClientService: SocketClientService,
    ) {}

    drawAllCharacters(): void {
        this.socketClientService.send('getCharacters', {}, (data: { characters: Character[] }) => {
            data.characters.forEach((character) => {
                this.drawingService.drawImage(character.d4Attribute, { x: 0, y: 0 });
            });
        });
    }
}
