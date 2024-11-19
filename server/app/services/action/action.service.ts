import { DIRECTIONS } from '@app/const/const-values';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { CLOSED_DOOR_URL, OPENED_DOOR_URL, TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
@Injectable()
export class ActionService {
    directions = DIRECTIONS;
    constructor(
        private gameDataService: GameDataService,
        private combatManagementService: CombatManagementService,
    ) {}

    isActionPossible(accessCode: string): Coordinate[] {
        const actionPositions: Coordinate[] = [];
        const character = this.gameDataService.getActivePlayer(accessCode);
        if (character) {
            for (const direction of this.directions) {
                const actionPosition = { x: character.position.x + direction.row, y: character.position.y + direction.col };
                if (this.canUseAction(accessCode, actionPosition)) {
                    actionPositions.push(actionPosition);
                }
            }

            if (character.inventory.includes(ItemType.RayGun)) {
                const numRows = this.gameDataService.getGameMap(accessCode).mapGrid.length - 1;
                const numCols = numRows;

                for (const dir of this.directions) {
                    let currentX = character.position.x;
                    let currentY = character.position.y;

                    while (currentX < Infinity) {
                        currentX += dir.row;
                        currentY += dir.col;

                        if (currentX < 0 || currentX >= numRows || currentY < 0 || currentY >= numCols) {
                            break;
                        }

                        const currentPos = { x: currentX, y: currentY };
                        const currentTile = this.gameDataService.getGameMapTile(accessCode, currentPos);

                        if (this.findCharacterOnTile(accessCode, currentPos)) {
                            actionPositions.push(currentPos);
                            break;
                        }

                        if (currentTile.tileType === TileType.ClosedDoor || currentTile.tileType === TileType.Wall) {
                            break;
                        }
                    }
                }
            }
        }

        return actionPositions;
    }

    actionPerformedOn(server: Server, accessCode: string, actionPosition: Coordinate, character: Character): boolean {
        const tile = this.gameDataService.getGameMapTile(accessCode, actionPosition);
        if (!tile) return true;

        const playerAttacked = this.findCharacterOnTile(accessCode, actionPosition);
        if (playerAttacked) {
            this.combatManagementService.handleCombatStart(accessCode, character, playerAttacked, server);
            return false;
        } else {
            character.actionsLeft = 0;
            this.gameDataService.setPlayerList(
                accessCode,
                this.gameDataService.getPlayerList(accessCode).map((player) => {
                    if (player.id === character.id) {
                        return character;
                    }
                    return player;
                }),
            );
            const gameStats = this.gameDataService.getGameStats(accessCode);
            gameStats.totalDoorChanged.includes(this.gameDataService.getTileString(actionPosition));
            let logMessage = LogMessage.DoorOpened;
            if (tile.tileType === TileType.ClosedDoor) {
                tile.tileType = TileType.OpenedDoor;
                tile.tileUrl = OPENED_DOOR_URL;
            } else if (tile.tileType === TileType.OpenedDoor) {
                tile.tileType = TileType.ClosedDoor;
                tile.tileUrl = CLOSED_DOOR_URL;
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
