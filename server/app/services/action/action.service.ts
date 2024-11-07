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

    actionPerformedOn(server: Server, accessCode: string, actionPosition: Coordinate, character: Character): void {
        const tile = this.gameDataService.getGameMapTile(accessCode, actionPosition);
        if (!tile) {
            return;
        }

        if (this.isCharacterOnTile(accessCode, actionPosition)) {
            const playerAttacked = this.gameDataService.getPlayerByPosition(accessCode, actionPosition);
            this.combatManagementService.handleCombatStart(accessCode, character, playerAttacked, server);
        } else {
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
            } else {
                return;
            }
            server.to(accessCode).emit(SocketEvent.DoorAction, {
                gameMap: this.gameDataService.getGameMap(accessCode),
                userName: character.name,
                message: logMessage,
                sentTime: this.gameDataService.getCurrentTime(),
            });
        }
    }

    private canUseAction(accessCode: string, actionPosition: Coordinate): boolean {
        if (this.gameDataService.getGameMapTile(accessCode, actionPosition)) {
            if (
                this.gameDataService.getGameMapTile(accessCode, actionPosition).tileType === TileType.ClosedDoor ||
                this.gameDataService.getGameMapTile(accessCode, actionPosition).tileType === TileType.OpenedDoor
            ) {
                return true;
            }
            if (this.isCharacterOnTile(accessCode, actionPosition)) {
                return true;
            }
        }
        return false;
    }

    private isCharacterOnTile(accessCode: string, coordinate: Coordinate): boolean {
        return this.gameDataService
            .getPlayerList(accessCode)
            .some((player) => player.position.x === coordinate.x && player.position.y === coordinate.y);
    }
}
