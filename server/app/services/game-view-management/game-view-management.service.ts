import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

@Injectable()
export class GameViewManagementService {
    constructor(private readonly gameViewService: GameViewService) {}

    initializeGameData(client: Socket, accessCode: string, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.initializeGameData(accessCode, gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap(accessCode);
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }
}
