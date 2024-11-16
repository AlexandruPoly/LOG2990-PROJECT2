import { GameData } from '@app/interfaces/game-data';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class VirtualPlayerManagementService {
    virtualPlayers: Map<string, VirtualPlayerService> = new Map();

    constructor(private eventEmitter: EventEmitter2) {}

    addVirtualPlayer(characterId: string, accessCode: string, gameData: GameData) {
        this.virtualPlayers.set(characterId, new VirtualPlayerService());
        this.virtualPlayers.get(characterId).accessCode = accessCode;
        this.virtualPlayers.get(characterId).isAgressive =
            gameData.playerList.find((player) => player.id === characterId).VirtualType === 'Agressif' ? true : false;
        this.virtualPlayers.get(characterId).characters = gameData.playerList;
        this.virtualPlayers.get(characterId).gameMap = gameData.gameMap.mapGrid;
        this.virtualPlayers.get(characterId).possibleMoves = [];
        this.virtualPlayers.get(characterId).possibleActions = [];
        this.virtualPlayers.get(characterId).character = gameData.playerList.find((player) => player.id === characterId);
        this.virtualPlayers.get(characterId).isTurn = false;
    }

    startTurn(characterId: string, gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[]) {
        let vp = this.virtualPlayers.get(characterId);
        vp.isTurn = true;
        vp.isCombatTurn = false;
        const timeBeforeAction = vp.randomTimeBeforeAction();
        this.updateVPData(characterId, gameData, possibleActions, possibleMoves);
        setTimeout(() => {
            if (vp) {
                if (vp.possibleActions.length > 0 && vp.character.actionsLeft > 0) {
                    let action = vp.actionVirtualPlayer();
                    if (action.x !== -1 && action.y !== -1) {
                        if (vp.isTurn) {
                            this.eventEmitter.emit(SocketEvent.ActionPerformed + 'VP', {
                                accessCode: vp.accessCode,
                                playerId: characterId,
                                coordinate: action,
                            });
                        }
                        return;
                    }
                }
                if (vp.skipTurn()) {
                    if (vp.isTurn) {
                        this.eventEmitter.emit(SocketEvent.EndTurn + 'VP', { accessCode: vp.accessCode, playerId: characterId });
                        return;
                    }
                }
                let move = vp.movementVirtualPlayer();
                if (move.x !== -1 && move.y !== -1) {
                    if (vp.isTurn) {
                        this.eventEmitter.emit(SocketEvent.PlayerMoved + 'VP', {
                            accessCode: vp.accessCode,
                            playerId: characterId,
                            coordinate: move,
                        });
                    }
                }
            }
        }, timeBeforeAction);
    }

    combatStart(characterId: string, isStarting: boolean) {
        let vp = this.virtualPlayers.get(characterId);
        vp.isCombatTurn = isStarting;
        if (isStarting) {
            this.combat(characterId, vp.character);
        }
    }

    changeCombatPlayer(characterId: string, character: Character) {
        let vp = this.virtualPlayers.get(characterId);
        vp.character = character;
        vp.isCombatTurn = !vp.isCombatTurn;
        if (vp.isCombatTurn) {
            this.combat(characterId, vp.character);
        }
    }

    combat(characterId: string, character: Character) {
        let vp = this.virtualPlayers.get(characterId);
        vp.character = character;
        const timeBeforeAction = vp.randomTimeBeforeAttack();
        console.log('attend ', timeBeforeAction);
        setTimeout(() => {
            if (vp) {
                const action = vp.combat();
                console.log(action);
                if (action === 'attack') {
                    if (vp.isCombatTurn){
                    this.eventEmitter.emit(SocketEvent.PlayerAttack + 'VP', { accessCode: vp.accessCode });
                    }
                    return;
                }
                if (action === 'flee') {
                    if (vp.isCombatTurn){
                    this.eventEmitter.emit(SocketEvent.PlayerFlee + 'VP', { accessCode: vp.accessCode });
                    }
                    return;
                }
            }
        }, timeBeforeAction);
    }

    endTurn(characterId: string) {
        let vp = this.virtualPlayers.get(characterId);
        vp.isTurn = false;
    }

    private updateVPData(characterId: string, gameData: GameData, possibleActions: Coordinate[], possibleMoves: ReachableTileInfo[]) {
        this.virtualPlayers.get(characterId).characters = gameData.playerList;
        this.virtualPlayers.get(characterId).gameMap = gameData.gameMap.mapGrid;
        this.virtualPlayers.get(characterId).possibleActions = possibleActions;
        this.virtualPlayers.get(characterId).possibleMoves = possibleMoves;
        this.virtualPlayers.get(characterId).character = gameData.playerList.find((player) => player.id === characterId);
    }
}
