import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { Character } from '@common/character';
import { InGameService } from '@app/services/in-game/in-game.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    serverCountDown: number;

    constructor(
        private inGameService: InGameService,
        private drawingService: DrawingService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private gameDataService: GameDataService,
        private router: Router,
    ) {}

    initialize() {
        this.gameDataService.initialize(history.state.gameMap, history.state.character, history.state.characterList, history.state.accessCode);
        this.inGameService.initialize();
        this.chatAndLogsService.clearLogs();
        this.startTimer();
    }

    // Console log temporaire
    handleLeftClick(coordinate: Coordinate): void {
        this.drawingService.drawImage(Layer.BACK, '/assets/characters/PERSO2.png', coordinate);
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
        this.drawingService.clearCanvas(Layer.FRONT);
        this.drawingService.drawHoverZone(Layer.FRONT, coordinate);
    }

    handleMouseLeave(): void {
        // eslint-disable-next-line no-console
        console.log('Mouse Leave');
    }

    disconnect() {
        this.gameDataService.disconnect();
        this.chatAndLogsService.disconnect();
        // console.log('Disconnected');
        this.router.navigate(['/home']);
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on('countDownUpdate', (countDown: number) => {
            this.serverCountDown = countDown;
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

    startTimer() {
        this.gameDataService.socketClientService.send('timerStart', {});
    }
    getSocketClientService() {
        return this.gameDataService.socketClientService;
    }
}
