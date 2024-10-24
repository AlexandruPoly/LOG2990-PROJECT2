import { Injectable } from '@angular/core';
import { Character } from '@common/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { DrawingService } from '@app/services/drawing/drawing.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    gameMap: GameMap;
    playerCharacter: Character;
    opponentCharacter: Character;
    characterList: Character[];
    accessCode: string;
    inCombat: boolean = false;

    constructor(
        public socketClientService: SocketClientService,
        private drawingService: DrawingService,
    ) {}

    connect() {
        this.socketClientService.connect();
        this.playerCharacter = history.state.character;
        this.accessCode = history.state.accessCode;
        this.gameMap = history.state.gameMap;
        this.characterList = history.state.characterList;
    }

    // Console log temporaire
    handleLeftClick(coordinate: Coordinate): void {
        this.drawingService.drawImage('/assets/characters/PERSO2.png', coordinate);
        // eslint-disable-next-line no-console
        console.log('Left Click at:', coordinate);
    }

    handleRightClick(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Right Click at:', coordinate);
    }

    handleLeftEnter(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Left Enter at:', coordinate);
    }

    handleRightEnter(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Right Enter at:', coordinate);
    }

    handleMouseUp(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Mouse Up at:', coordinate);
    }

    handleMouseHover(coordinate: Coordinate): void {
        this.drawingService.clearCanvas();
        this.drawingService.setStrokeColor('cyan');
        this.drawingService.setStrokeSize(5);
        this.drawingService.rectangleFromCoordinate(coordinate);
    }

    handleMouseLeave(): void {
        this.drawingService.clearCanvas();
    }

    startCombat() {
        this.inCombat = true;
        this.setOpponentCharacter(this.playerCharacter);
        this.socketClientService.send('startCombat', {
            playerCharacter: this.playerCharacter,
            opponentCharacter: this.opponentCharacter,
            playerPosition: { x: 0, y: 0 } as Coordinate,
            opponentPosition: { x: 1, y: 1 } as Coordinate,
        });
    }

    statToArray(stat: string, character: Character): unknown[] {
        if (!character) return [];
        switch (stat) {
            case 'speed':
                return new Array(character.speed);
            case 'defense':
                return new Array(character.defense);
            case 'damage':
                return new Array(character.damage);
            default:
                return new Array(character.health);
        }
    }
    private setOpponentCharacter(yourCharacter: Character) {
        const opponentCharacter = this.characterList.find((character) => character !== yourCharacter);
        this.opponentCharacter = opponentCharacter ? opponentCharacter : yourCharacter;
    }
}
