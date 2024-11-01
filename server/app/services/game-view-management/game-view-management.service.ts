import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Server } from 'Socket.io';
import { MovementService } from '@app/services/movement/movement.service';
import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

@Injectable()
export class GameViewManagementService {
    constructor(private readonly gameViewService: GameViewService,
                private readonly movementService: MovementService
    ) {}

    initializeGameData(client: Socket, accessCode: string, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.initializeGameData(accessCode, gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap(accessCode);
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }

    // getPlayerList(accessCode: string, server: Server) {
    //     const players = this.gameViewService.getCharacters();
    //     server.to(accessCode).emit(SocketEvent.PlayerList, players);
    // }

    // getPossibleMoves(client: Socket, characterId: string) {
    //     console.log('getPossibleMoves');
    //     const possibleMoves = this.movementService.calculateReachableTilesWithPaths(
    //         this.gameViewService.getGameMap().mapGrid,
    //         this.gameViewService.getCharacterById(characterId).position,
    //         this.gameViewService.getCharacters(),
    //         this.gameViewService.getCharacterById(characterId).speed);

    //     client.emit(SocketEvent.GetPossibleMoves, possibleMoves);
    // }

}
