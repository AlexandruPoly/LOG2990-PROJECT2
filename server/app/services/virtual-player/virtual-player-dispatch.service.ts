import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Coordinate } from '@common/coordinate';
import { SocketEvent } from '@common/cons-socket-events';
import { GameData } from '@app/interfaces/game-data';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { VirtualPlayerManagementService } from '@app/services/virtual-player/virtual-player-management.service';

import { Server } from 'socket.io';

import { ActionManagementService } from '../action/action-management.service';
import { TurnManagementService } from '../turn-management/turn-management.service';

@Injectable()
export class VirtualPlayerDispatchService {
    server: Server;
    constructor(private virtualPlayerManagementService: VirtualPlayerManagementService,
                private actionManagementService: ActionManagementService,
                private turnManagementService: TurnManagementService
    ) {}

    //    ACTION DE JV 
    //----------------------
    @OnEvent(SocketEvent.PlayerMoved + 'VP')
    handlePlayerMovedJV(data: { accessCode: string; playerId: string; coordinate: Coordinate }) {
        this.actionManagementService.handlePlayerMoved(this.server, data.accessCode, data.playerId, data.coordinate);
    }

    @OnEvent(SocketEvent.EndTurn + 'VP')
    handleEndTurnJV(data: { accessCode: string; playerId: string }) {
        this.turnManagementService.endTurn(this.server, data.accessCode);
    }

    @OnEvent(SocketEvent.ActionPerformed + 'VP')
    handleActionPerformedJV(data: { accessCode: string; playerId: string; coordinate: Coordinate }) {
        this.actionManagementService.handleAction(this.server, data.accessCode, data.playerId, data.coordinate);
    }

    //   EVENT POUR JV
    //----------------------
    //A IMPLÉMENTER DANS LE RESTE DU SERVEUR
    @OnEvent(SocketEvent.AddVirtualPlayer)
    handleAddVirtualPlayer(data: { playerId: string; accessCode: string; gameData: GameData }) {
        this.virtualPlayerManagementService.addVirtualPlayer(data.playerId, data.accessCode, data.gameData);
    }

    @OnEvent(SocketEvent.StartTurn)
    handleStartTurn(data: { playerId: string; data : {gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[] }}) {
        console.log("START TURN");
        console.log('PlayerId: ' + data.playerId);
        console.log(data);
        this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    }

    @OnEvent(SocketEvent.PlayerMoved)
    handlePlayerMoved(data: { playerId: string; data : {gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[] }}) {
        this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    }

    @OnEvent(SocketEvent.ResumeTurn)
    handleResumeTurn(data: { playerId: string; data : {gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[] }}) {
        this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    }

    @OnEvent(SocketEvent.EndTurn)
    handleEndTurn(data: { accessCode: string; playerId: string }) {
        //DOIS TOUT ARRETER DE FAIRE
        //JE SAIS PAS COMMENT FAIRE ENCORE
    }


}
