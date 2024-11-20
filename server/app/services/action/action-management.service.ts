import { BONUS_STAT, MOVEMENT_INTERVAL } from '@app/const/const-values';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { ActionService } from './action.service';

@Injectable()
export class ActionManagementService {
    constructor(
        private readonly actionService: ActionService,
        private gameDataService: GameDataService,
        private movementService: MovementService,
        private turnManagementService: TurnManagementService,
    ) {}
    handleAction(server: Server, accessCode: string, characterId: string, actionPosition: Coordinate) {
        if (this.actionService.actionPerformedOn(server, accessCode, actionPosition, this.gameDataService.getPlayerById(accessCode, characterId)))
            this.getActionsAvailable(server, accessCode);
    }

    async handlePlayerMoved(server: Server, accessCode: string, characterId: string, destination: Coordinate) {
        const player = this.gameDataService.getPlayerById(accessCode, characterId);
        const gameMap = this.gameDataService.getGameMap(accessCode);
        const isDebugEnabled = this.gameDataService.getDebugState(accessCode);

        if (!gameMap) return;
        const possibleMoves = await this.movementService.calculateReachableTilesWithPaths(
            gameMap.mapGrid,
            player.position,
            this.gameDataService.getPlayerList(accessCode),
            player.movementLeft,
            player.inventory.includes(ItemType.JetPack),
        );

        const reachableTileInfo = this.movementService.getReachableTilePath(possibleMoves, destination);
        if (!reachableTileInfo) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: player.name,
                message: LogMessage.InvalidMove,
                sentTime: this.gameDataService.getCurrentTime(),
            });
            return;
        }
        this.turnManagementService.pauseTurnTimer(accessCode);
        for (let i = 1; i < reachableTileInfo.path.length; i++) {
            await this.emitDelay(MOVEMENT_INTERVAL);
            player.position = reachableTileInfo.path[i];
            const tilePos = this.gameDataService.getTileString(reachableTileInfo.path[i]);
            let tileCost = this.movementService.getMovementCostForTileType(gameMap.mapGrid[reachableTileInfo.path[i].x][reachableTileInfo.path[i].y]);
            const gameStats = this.gameDataService.getGameStats(accessCode);
            if (!gameStats.totalTileExplored.includes(tilePos) && tileCost !== Infinity) gameStats.totalTileExplored.push(tilePos);
            if (!player.playerStat.totalTileExplored.includes(tilePos)) player.playerStat.totalTileExplored.push(tilePos);

            const itemOnTile = this.movementService.getItemOnTile(gameMap.mapGrid[reachableTileInfo.path[i].x][reachableTileInfo.path[i].y]);

            if (itemOnTile) {
                this.handleItemPickedUp(accessCode, characterId, reachableTileInfo.path[i], itemOnTile);
                server.to(accessCode).emit(SocketEvent.ItemsOnMapChanged, {
                    gameMap: this.gameDataService.getGameMap(accessCode),
                    characterList: this.gameDataService.getPlayerList(accessCode),
                    userName: player.name,
                    sentTime: this.gameDataService.getCurrentTime(),
                    item: itemOnTile,
                    message: LogMessage.ItemPickedUp,
                });
                this.turnManagementService.resumeTurnTimer(accessCode, server);
            }

            if (
                !isDebugEnabled &&
                !player.inventory.includes(ItemType.IceSkates) &&
                this.movementService.fallOnIce(gameMap.mapGrid[reachableTileInfo.path[i].x][reachableTileInfo.path[i].y].tileType)
            ) {
                server.to(accessCode).emit(SocketEvent.LogMessage, {
                    userName: player.name,
                    message: LogMessage.FailOnIce,
                    sentTime: this.gameDataService.getCurrentTime(),
                });
                this.emitPlayerList(accessCode, server);
                this.turnManagementService.endTurn(server, accessCode);
                return;
            }

            if (tileCost === Infinity && player.inventory.includes(ItemType.JetPack)) tileCost = 1;

            player.movementLeft = player.movementLeft - tileCost;
            this.emitPlayerList(accessCode, server);
            if (itemOnTile) return;
        }
        this.turnManagementService.resumeTurnTimer(accessCode, server);
    }
    async emitDelay(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    async getActionsAvailable(server: Server, accessCode: string) {
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);
        const actionPossible = this.actionService.isActionPossible(accessCode);
        const gameMap = this.gameDataService.getGameMap(accessCode);
        const reachableTileInfo = await this.movementService.calculateReachableTilesWithPaths(
            gameMap.mapGrid,
            activePlayer.position,
            this.gameDataService.getPlayerList(accessCode),
            activePlayer.movementLeft,
            activePlayer.inventory.includes(ItemType.JetPack),
        );
        if (this.verifyPlayerCanContinueTurn(actionPossible, activePlayer)) {
            if (activePlayer.isVirtual) {
                this.turnManagementService.handleVirtualPlayerTurn(server, accessCode, activePlayer);
            } else {
                server.to(activePlayer.socketId).emit(SocketEvent.PossibleActions, {
                    actionTab: actionPossible,
                    possibleMoves: reachableTileInfo,
                });
            }
        } else {
            if (!activePlayer.isVirtual) {
                this.turnManagementService.endTurn(server, accessCode);
            }
        }
    }

    verifyPlayerCanContinueTurn(actionTab: Coordinate[], playerTurn: Character): boolean {
        return (playerTurn.actionsLeft > 0 && actionTab.length > 0) || playerTurn.movementLeft > 0;
    }
    emitPlayerList(accessCode: string, server: Server) {
        const characterList = this.gameDataService.getPlayerList(accessCode);
        server.to(accessCode).emit(SocketEvent.UpdatePlayerList, characterList);
    }

    handleItemPickedUp(accessCode: string, characterId: string, position: Coordinate, itemOnTile: string) {
        const player = this.gameDataService.getPlayerById(accessCode, characterId);
        player.inventory.push(itemOnTile);
        delete this.gameDataService.getGameMapTile(accessCode, position).itemType;
        switch (itemOnTile) {
            case ItemType.LightSaber:
                player.damage += BONUS_STAT;
                break;
            case ItemType.Helmet:
                player.defense += BONUS_STAT;
                break;
            case ItemType.HoverBoard:
                if (player.inventory.length === 1) {
                    player.movementLeft = player.movementLeft * 2;
                    break;
                }
        }
        if (player.inventory.includes(ItemType.HoverBoard) && itemOnTile !== ItemType.HoverBoard) {
            player.movementLeft = Math.floor(player.movementLeft / 2);
        }
    }

    handleItemDropped(server: Server, accessCode: string, character: Character, item: string) {
        const gameMap = this.gameDataService.getGameMap(accessCode);
        const player = this.gameDataService.getPlayerById(accessCode, character.id);

        switch (item) {
            case ItemType.LightSaber:
                player.damage -= BONUS_STAT;
                break;
            case ItemType.Helmet:
                player.defense -= BONUS_STAT;
                break;
        }

        if (player.inventory.includes(item)) {
            player.inventory = player.inventory.filter((i) => i !== item);
            gameMap.mapGrid[player.position.x][player.position.y].itemType = item;
            server.to(accessCode).emit(SocketEvent.ItemsOnMapChanged, {
                gameMap,
                characterList: this.gameDataService.getPlayerList(accessCode),
                userName: player.name,
                sentTime: this.gameDataService.getCurrentTime(),
                item,
                message: LogMessage.ItemDropped,
            });
        }
    }
    async teleportPlayer(server: Server, accessCode: string, destination: Coordinate, characterId: string) {
        const player = this.gameDataService.getPlayerById(accessCode, characterId);
        const tileToTeleportTo = this.gameDataService.getGameMapTile(accessCode, destination);
        const playerList = this.gameDataService.getPlayerList(accessCode);
        this.turnManagementService.pauseTurnTimer(accessCode);
        if (this.movementService.isTileAvailable(tileToTeleportTo, destination, playerList)) {
            player.position = destination;
            this.emitPlayerList(accessCode, server);
        }
        this.turnManagementService.resumeTurnTimer(accessCode, server);
    }
}
