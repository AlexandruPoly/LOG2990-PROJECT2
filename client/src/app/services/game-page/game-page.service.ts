import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { DrawingService } from '@app/services/drawing/drawing.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { Character } from '@common/character';
import { InGameService } from '@app/services/in-game/in-game.service';
import { GameDataService } from '../in-game/game-data.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {

    constructor(
        private inGameService: InGameService,
        private drawingService: DrawingService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private gameDataService: GameDataService
    ) {}

    initialize() {
        this.gameDataService.initialize(history.state.gameMap, history.state.character, history.state.characterList, history.state.accessCode);
        this.inGameService.initialize();
        this.chatAndLogsService.clearLogs();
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
        this.inGameService.drawEverything();
        this.drawingService.clearCanvas();
        this.drawingService.setStrokeColor('cyan');
        // eslint-disable-next-line
        this.drawingService.setStrokeSize(5);
        this.drawingService.rectangleFromCoordinate(coordinate);
    }

    handleMouseLeave(): void {
        this.drawingService.clearCanvas();
    }

    disconnect() {
        this.gameDataService.disconnect();
        this.chatAndLogsService.disconnect();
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

    getSocketClientService() {
        return this.gameDataService.socketClientService;
    }

}
