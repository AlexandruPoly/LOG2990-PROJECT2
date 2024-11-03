import { DIRECTIONS } from '@app/const/const-values';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
@Injectable()
export class ActionService {
    constructor(private gameViewService: GameViewService) {}

    directions = DIRECTIONS;

    isActionPossible(accessCode: string): Coordinate[] {
        let actionPositions: Coordinate[] = [];
        const characterId = this.gameViewService.getActivePlayerId(accessCode);
        const character = this.gameViewService.getPlayerList(accessCode).find((player) => player.id === characterId);
        for (const direction of this.directions) {
            const actionPosition = { x: character.position.x + direction.row, y: character.position.y + direction.col };
            if (this.canUseAction(accessCode, actionPosition)) {
                actionPositions.push(actionPosition);
            }
        }
        return actionPositions;
    }

    private canUseAction(accessCode: string, actionPosition: Coordinate): boolean {
        if (
            this.gameViewService.getGameMapTile(accessCode, actionPosition).tileType === TileType.ClosedDoor ||
            this.gameViewService.getGameMapTile(accessCode, actionPosition).tileType === TileType.OpenedDoor
        ) {
            return true;
        }
        if (
            this.gameViewService
                .getPlayerList(accessCode)
                .find((player) => player.position.x === actionPosition.x && player.position.y === actionPosition.y)
        ) {
            return true;
        }
        return false;
    }
}
