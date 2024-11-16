import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Coordinate } from '@common/coordinate';
import { SocketEvent } from '@common/cons-socket-events';
import { GameData } from '@app/interfaces/game-data';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { VirtualPlayerManagementService } from '@app/services/virtual-player/virtual-player-management.service';
import { Character } from '@common/character';

import { Server } from 'socket.io';

import { ActionManagementService } from '@app/services/action/action-management.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';

@Injectable()
export class VirtualPlayerDispatchService {
    server: Server;
    constructor(
        private virtualPlayerManagementService: VirtualPlayerManagementService,
        private actionManagementService: ActionManagementService,
        private turnManagementService: TurnManagementService,
        private combatManagementService: CombatManagementService,
    ) {}

    //    ACTION DE JV
    // ----------------------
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

    // COMBAT
    @OnEvent(SocketEvent.PlayerAttack + 'VP')
    handlePlayerAttack(data: { accessCode: string }) {
        this.combatManagementService.handlePlayerAttack(this.server, data.accessCode);
    }

    @OnEvent(SocketEvent.PlayerFlee + 'VP')
    handlePlayerFlee(data: { accessCode: string }) {
        this.combatManagementService.handlePlayerFlee(this.server, data.accessCode);
    }

    @OnEvent(SocketEvent.ItemDropped + 'VP')
    handleDropItem(data: { accessCode: string; character: Character; item: string }) {
        this.actionManagementService.handleItemDropped(this.server, data.accessCode, data.character, data.item);
    }

    //   EVENT POUR JV
    // ----------------------
    // A IMPLÉMENTER DANS LE RESTE DU SERVEUR
    @OnEvent(SocketEvent.AddVirtualPlayer)
    handleAddVirtualPlayer(data: { playerId: string; accessCode: string; gameData: GameData }) {
        this.virtualPlayerManagementService.addVirtualPlayer(data.playerId, data.accessCode, data.gameData);
    }

    @OnEvent(SocketEvent.StartTurn)
    handleStartTurn(data: { playerId: string; data: { gameData: GameData; possibleActions: Coordinate[]; possibleMoves: ReachableTileInfo[] } }) {
        this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    }

    // @OnEvent(SocketEvent.PlayerMoved)
    // handlePlayerMoved(data: { playerId: string; data : {gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[] }}) {
    //     this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    // }

    // @OnEvent(SocketEvent.ResumeTurn)
    // handleResumeTurn(data: { playerId: string; data : {gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[] }}) {
    //     this.virtualPlayerManagementService.startTurn(data.playerId, data.data.gameData, data.data.possibleActions, data.data.possibleMoves);
    // }

    @OnEvent(SocketEvent.EndTurn)
    handleEndTurn(data: { accessCode: string; playerId: string }) {
        this.virtualPlayerManagementService.endTurn(data.playerId);
    }

    // -COMBAT
    @OnEvent(SocketEvent.CombatStart)
    handleCombatStart(data: { playerID: string; isStarting: boolean }) {
        this.virtualPlayerManagementService.combatStart(data.playerID, data.isStarting);
    }

    @OnEvent(SocketEvent.ChangeCombatPlayer)
    handleChangeCombatPlayer(playerID: string, player: Character) {
        this.virtualPlayerManagementService.changeCombatPlayer(playerID, player);
    }

    // DELETE VP
    @OnEvent(SocketEvent.DeleteVirtualPlayers)
    handleDeleteVirtualPlayer(data: { accessCode: string }) {
        this.virtualPlayerManagementService.removeVirtualPlayers(data.accessCode);
    }


}
