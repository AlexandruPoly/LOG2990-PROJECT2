import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';
import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Server } from 'Socket.io';
import { MovementService } from '@app/services/movement/movement.service';

@Injectable()
export class GameViewManagementService {
    constructor(private readonly gameViewService: GameViewService,
                private readonly movementService: MovementService
    ) {}

    initializeGameView(client: Socket, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.setGameMap(gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap();
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }

    getPlayerList(accessCode: string, server: Server) {
        const players = this.gameViewService.getCharacters();
        server.to(accessCode).emit(SocketEvent.PlayerList, players);
    }

    getPossibleMoves(client: Socket, characterId: string) {
        console.log('getPossibleMoves');
        const possibleMoves = this.movementService.calculateReachableTilesWithPaths(
            this.gameViewService.getGameMap().mapGrid,
            this.gameViewService.getCharacterById(characterId).position,
            this.gameViewService.getCharacters(),
            this.gameViewService.getCharacterById(characterId).speed);

        client.emit(SocketEvent.GetPossibleMoves, possibleMoves);
    }

}
