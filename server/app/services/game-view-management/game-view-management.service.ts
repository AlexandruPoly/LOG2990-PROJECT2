import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';
import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class GameViewManagementService {
    constructor(private readonly gameViewService: GameViewService) {}

    initializeGameView(client: Socket, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.setGameMap(gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap();
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }
}
