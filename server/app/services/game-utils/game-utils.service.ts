import { Coordinate } from '@common/coordinate';
import { DIRECTIONS } from '@app/const/const-values';
import { Character } from '@common/character';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { TileType } from '@common/const-tile';

export class GameUtils {
    calculatePossibleActions(
        gameDataService: GameDataService,
        accessCode: string,
        character: Character,
    ): Coordinate[] {
        const actionPositions: Coordinate[] = [];
        for (const direction of DIRECTIONS) {
            const actionPosition = {
                x: character.position.x + direction.row,
                y: character.position.y + direction.col,
            };
            if (this.canUseAction(gameDataService, accessCode, actionPosition)) {
                actionPositions.push(actionPosition);
            }
        }
        return actionPositions;
    }

    private canUseAction(gameDataService: GameDataService, accessCode: string, actionPosition: Coordinate): boolean {
        const tile = gameDataService.getGameMapTile(accessCode, actionPosition);
        if (tile) {
            const playerOnTile = gameDataService
                .getPlayerList(accessCode)
                .some((player) => player.position.x === actionPosition.x && player.position.y === actionPosition.y);

            return tile.tileType === TileType.ClosedDoor || tile.tileType === TileType.OpenedDoor || playerOnTile;
        }
        return false;
    }
}
