import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { TileInfosService } from '@app/services/tile-infos-service/tile-infos.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    constructor(
        private inGameService: InGameService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private gameDataService: GameDataService,
        private router: Router,
        private tileInfos: TileInfosService,
    ) {}

    initialize() {
        this.gameDataService.initialize(history.state.gameMap, history.state.character, history.state.characterList, history.state.accessCode);
        this.inGameService.initialize();
        this.chatAndLogsService.clearLogs();
        this.initialized = !this.initialized;
    }

    // Console log temporaire
    handleLeftClick(coordinate: Coordinate): void {
        this.inGameService.leftClick(coordinate);
    }

    // Va être utile plus tard
    // eslint-disable-next-line
    handleRightClick(coordinate: Coordinate): void {
        if (this.gameDataService.activePlayerID === this.gameDataService.playerCharacter.id) {
            this.tileInfos.tile = this.gameDataService.gameMap.mapGrid[coordinate.x][coordinate.y];
            const foundCharacter = this.gameDataService.characterList.find((character) => {
                return character.position?.x === coordinate.x && character.position?.y === coordinate.y;
            });

            if (foundCharacter) {
                this.tileInfos.character = foundCharacter;
            } else {
                this.tileInfos.character.set(null);
            }
        }
    }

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
