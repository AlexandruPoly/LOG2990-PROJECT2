import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    constructor(
        private inGameService: InGameService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private gameDataService: GameDataService,
        private router: Router,
    ) {}

    initialize() {
        this.gameDataService.initialize(history.state.gameMap, history.state.character, history.state.characterList, history.state.accessCode);
        this.inGameService.initialize();
        this.chatAndLogsService.clearLogs();
    }

    // Console log temporaire
    handleLeftClick(coordinate: Coordinate): void {
        this.inGameService.leftClick(coordinate);
    }

    // Va être utile plus tard
    // eslint-disable-next-line
    handleRightClick(coordinate: Coordinate): void {}

    // Va être utile plus tard
    // eslint-disable-next-line
    handleLeftEnter(coordinate: Coordinate): void {}

    // Va être utile plus tard
    // eslint-disable-next-line
    handleRightEnter(coordinate: Coordinate): void {}

    // Va être utile plus tard
    // eslint-disable-next-line
    handleMouseUp(coordinate: Coordinate): void {}

    handleMouseHover(coordinate: Coordinate): void {
        this.inGameService.drawEverythingFront(coordinate);
    }

    // eslint-disable-next-line
    handleMouseLeave(): void {}

    disconnect() {
        this.gameDataService.disconnect();
        this.chatAndLogsService.disconnect();
        this.router.navigate(['/home']);
    }

    statToArray(stat: number): number[] {
        return new Array(stat);
    }
}
