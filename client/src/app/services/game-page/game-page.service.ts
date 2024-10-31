import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';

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
        const coordPathTest = [{x:0,y:0},
            {x:1,y:0},
            {x:2,y:0},
            {x:3,y:0},
            {x:4,y:0},
            {x:4,y:1},
            {x:4,y:2},
            {x:5,y:2}];
        this.drawingService.drawPossibleMove(Layer.BACK, coordPathTest);
        this.drawingService.drawFullPath(Layer.BACK, coordPathTest);
        // eslint-disable-next-line no-console
        console.log('Left Click at:', coordinate);
    }

    handleRightClick(coordinate: Coordinate): void {
        const coordPathTest = [{x:0,y:0},
            {x:1,y:0},
            {x:2,y:0},
            {x:3,y:0},
            {x:4,y:0},
            {x:4,y:1},
            {x:4,y:2},
            {x:5,y:2}];
        this.drawingService.drawMouvementAnimation(Layer.FRONT, coordPathTest, '/assets/characters/PERSO2.png');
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

    statToArray(stat: number): number[] {
        return new Array(stat);
    }

    startTimer() {
        this.gameDataService.socketClientService.send('timerStart', {});
    }
    getSocketClientService() {
        return this.gameDataService.socketClientService;
    }
}
