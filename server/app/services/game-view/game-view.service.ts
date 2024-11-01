import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { ItemType } from '@common/const-items';

@Injectable()
export class GameViewService {
    gameMap: GameMap;
    characterList: Character[] = [];
    spawnPoint: Coordinate[] = [];

    setCharacters(playerList: Character[]): void {
        this.characterList = playerList;
    }

    setGameMap(gameMap: GameMap): void {
        this.gameMap = gameMap;
        this.findSpawnPoint();
    }

    getCharacters(): Character[] {
        return this.characterList;
    }

    getCharacterById(characterId: string): Character {
        return this.characterList.find((character) => character.id === characterId);
    }

    getGameMap(): GameMap {
        return this.gameMap;
    }

    getSpawnPoint(): Coordinate[] {
        return this.spawnPoint;
    }

    private findSpawnPoint(): void {
        console.log('GameViewService:findSpawnPoint');
        for (let x = 0; x < this.gameMap.mapGrid.length; x++) {
            for (let y = 0; y < this.gameMap.mapGrid[x].length; y++) {
                if (this.gameMap.mapGrid[x][y].itemType === ItemType.SpawnPoint) {
                    console.log('SpawnPoint found at:', { x, y });
                    this.spawnPoint.push({ x, y });
                }
            }
        }
    }
}
