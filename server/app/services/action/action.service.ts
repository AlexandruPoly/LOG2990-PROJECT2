import { DIRECTIONS } from '@app/const/const-values';
import { CLOSED_DOOR, OPEN_DOOR } from '@app/mocks/mock-games';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';
@Injectable()
export class ActionService {
    directions = DIRECTIONS;
    constructor(
        private gameDataService: GameDataService,
        private combatManagementService: CombatManagementService,
    ) {}

    isActionPossible(accessCode: string): Coordinate[] {
        const actionPositions: Coordinate[] = [];
        const characterId = this.gameDataService.getActivePlayer(accessCode).id;
        const character = this.gameDataService.getPlayerById(accessCode, characterId);
        for (const direction of this.directions) {
            if (character) {
                const actionPosition = { x: character.position.x + direction.row, y: character.position.y + direction.col };
                if (this.canUseAction(accessCode, actionPosition)) {
                    actionPositions.push(actionPosition);
                }
            }
        }

        return actionPositions;
    }

    actionPerformedOn(server: Server, accessCode: string, actionPosition: Coordinate, character: Character): boolean {
        const tile = this.gameDataService.getGameMapTile(accessCode, actionPosition);
        if (!tile) return true;
        character.isActionLeft = false;
        const playerAttacked = this.findCharacterOnTile(accessCode, actionPosition);
        if (playerAttacked) {
            this.combatManagementService.handleCombatStart(accessCode, character, playerAttacked, server);
            return false;
        } else {
            this.gameDataService.setPlayerList(
                accessCode,
                this.gameDataService.getPlayerList(accessCode).map((player) => {
                    if (player.id === character.id) {
                        return character;
                    }
                    return player;
                }),
            );
            let logMessage = LogMessage.DoorOpened;
            if (tile.tileType === TileType.ClosedDoor) {
                const newTile = OPEN_DOOR;
                newTile.tileCoord = actionPosition;
                this.gameDataService.setGameMapTile(accessCode, actionPosition, newTile);
            } else if (tile.tileType === TileType.OpenedDoor) {
                const newTile = CLOSED_DOOR;
                newTile.tileCoord = actionPosition;
                this.gameDataService.setGameMapTile(accessCode, actionPosition, newTile);
                logMessage = LogMessage.DoorClosed;
            }
            server.to(accessCode).emit(SocketEvent.DoorAction, {
                playerList: this.gameDataService.getPlayerList(accessCode),
                gameMap: this.gameDataService.getGameMap(accessCode),
                userName: character.name,
                message: logMessage,
                sentTime: this.gameDataService.getCurrentTime(),
            });
            return true;
        }
    }

    private canUseAction(accessCode: string, actionPosition: Coordinate): boolean {
        const tile = this.gameDataService.getGameMapTile(accessCode, actionPosition);
        if (tile) {
            if (tile.tileType === TileType.ClosedDoor || tile.tileType === TileType.OpenedDoor) {
                return true;
            }
            if (this.findCharacterOnTile(accessCode, actionPosition)) {
                return true;
            }
        }
        return false;
    }

    private findCharacterOnTile(accessCode: string, coordinate: Coordinate): Character | undefined {
        return this.gameDataService
            .getPlayerList(accessCode)
            .find((player) => player.position.x === coordinate.x && player.position.y === coordinate.y);
    }
}
