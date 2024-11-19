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
    }

    onResize(): void {
        this.inGameService.drawEverythingBack();
    }

    handleLeftClick(coordinate: Coordinate): void {
        this.inGameService.leftClick(coordinate);
    }

    handleRightClick(coordinate: Coordinate): void {
        if (this.gameDataService.activePlayerID === this.gameDataService.playerCharacter.id) {
            if (this.gameDataService.isDebugEnabled) {
                this.inGameService.teleportPlayer(coordinate);
            } else {
                this.tileInfos.tile.set(this.gameDataService.gameMap.mapGrid[coordinate.x][coordinate.y]);
                const foundCharacter = this.gameDataService.characterList.find((character) => {
                    return character.position?.x === coordinate.x && character.position?.y === coordinate.y;
                });

                this.tileInfos.character.set(foundCharacter || null);
            }
        }
    }

    handleMouseHover(coordinate: Coordinate): void {
        this.inGameService.drawEverythingFront(coordinate);
    }

    disconnect() {
        this.gameDataService.disconnect();
        this.chatAndLogsService.disconnect();
        this.router.navigate(['/home']);
    }

    statToArray(stat: number): number[] {
        return new Array(stat);
    }
}
